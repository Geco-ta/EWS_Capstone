
#include <SPI.h>
#include <LoRa.h>

// --- Pin 74HC165 (via Logic Level Converter) ---
#define PIN_SH_LD  25
#define PIN_CLK    26
#define PIN_QH     27

// --- Pin LoRa SX1278 ---
#define LORA_SCK   19
#define LORA_MISO  18
#define LORA_MOSI  23
#define LORA_NSS    5
#define LORA_RST   14
#define LORA_DIO0   2

#define LORA_FREQ  433E6

// --- Pin DRV8833 ---
#define DRV_EEP    4
#define DRV_IN1    17
#define DRV_IN2    16

// ===== Pemetaan channel 74HC165 =====

// U5: P1 sampai P8
const uint8_t MAP_U5[8] = {
  0, 1, 2, 3, 4, 5, 6, 7
};

// U4: P9 dan P10
const uint8_t MAP_P9_U4  = 3;
const uint8_t MAP_P10_U4 = 2;

// ===== Pemetaan urutan level =====
// Indeks array = urutan level
// Nilai array = nomor pin fisik

const uint8_t LEVEL_MAPPING[10] = {
  4, 3, 2, 1, 5, 6, 7, 8, 9, 10
};

// Membaca 1 byte dari 74HC165 (MSB first)
uint8_t readShiftByte() {
  uint8_t value = 0;

  for (int i = 7; i >= 0; i--) {

    if (digitalRead(PIN_QH) == HIGH) {
      value |= (1 << i);
    }

    digitalWrite(PIN_CLK, HIGH);
    delayMicroseconds(5);

    digitalWrite(PIN_CLK, LOW);
    delayMicroseconds(5);
  }

  return value;
}

// Membaca 10 sensor
// Bit 0 sampai 9 = P1 sampai P10
uint16_t readLevelSensors() {

  // Latch input paralel
  digitalWrite(PIN_CLK, LOW);
  digitalWrite(PIN_SH_LD, LOW);
  delayMicroseconds(5);

  digitalWrite(PIN_SH_LD, HIGH);
  delayMicroseconds(5);

  // Membaca U5 dan U4
  uint8_t dataU5 = readShiftByte();
  uint8_t dataU4 = readShiftByte();

  uint16_t combined = 0;

  // P1 sampai P8 dari U5
  for (int i = 0; i < 8; i++) {

    if ((dataU5 >> MAP_U5[i]) & 0x01) {
      combined |= (1 << i);
    }
  }

  // P9 dari input D U4
  if ((dataU4 >> MAP_P9_U4) & 0x01) {
    combined |= (1 << 8);
  }

  // P10 dari input C U4
  if ((dataU4 >> MAP_P10_U4) & 0x01) {
    combined |= (1 << 9);
  }

  return combined;
}

// Mendapatkan level tertinggi yang aktif
int getHighestLevel(uint16_t rawBits) {

  int level = 0;

  for (int i = 0; i < 10; i++) {

    // Mengambil nomor pin fisik berdasarkan mapping
    uint8_t physicalPin = LEVEL_MAPPING[i];

    // Memeriksa status sensor
    if ((rawBits >> (physicalPin - 1)) & 0x01) {
      level = i + 1;
    }
  }

  return level;
}

void setup() {

  Serial.begin(115200);

  // ===== DRV8833 =====
  pinMode(DRV_EEP, OUTPUT);
  pinMode(DRV_IN1, OUTPUT);
  pinMode(DRV_IN2, OUTPUT);

  digitalWrite(DRV_EEP, HIGH);
  digitalWrite(DRV_IN1, HIGH);
  digitalWrite(DRV_IN2, LOW);

  // ===== 74HC165 =====
  pinMode(PIN_SH_LD, OUTPUT);
  pinMode(PIN_CLK, OUTPUT);
  pinMode(PIN_QH, INPUT);

  digitalWrite(PIN_SH_LD, HIGH);
  digitalWrite(PIN_CLK, LOW);

  // ===== SPI & LoRa =====
  SPI.begin(
    LORA_SCK,
    LORA_MISO,
    LORA_MOSI,
    LORA_NSS
  );

  LoRa.setPins(
    LORA_NSS,
    LORA_RST,
    LORA_DIO0
  );

  if (!LoRa.begin(LORA_FREQ)) {

    Serial.println("Gagal inisialisasi LoRa SX1278!");

    while (true) {
      delay(1000);
    }
  }

  Serial.println("LoRa Pengirim siap.");
}

void loop() {

  // Membaca seluruh sensor
  uint16_t sensorBits = readLevelSensors();

  // Menghitung level berdasarkan mapping
  int level = getHighestLevel(sensorBits);

  // Membuat payload
  String payload =
    "LEVEL:" + String(level) +
    ",BITS:0x" + String(sensorBits, HEX);

  // Mengirim data LoRa
  LoRa.beginPacket();
  LoRa.print(payload);
  LoRa.endPacket();

  // Monitoring Serial
  Serial.println("Terkirim -> " + payload);

  delay(2000);
}
