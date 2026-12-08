#include <SPI.h>
#include <LoRa.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>

// --- Pengaturan WiFi & Firebase Realtime Database ---
#define WIFI_SSID        "NAMA_WIFI_ANDA"
#define WIFI_PASSWORD    "PASSWORD_WIFI_ANDA"
// Contoh URL: "https://ewscapstone-default-rtdb.asia-southeast1.firebasedatabase.app"
#define FIREBASE_HOST    "https://ewscapstone-default-rtdb.asia-southeast1.firebasedatabase.app"
// Kosongkan "" jika Rules Firebase masih test mode (read/write: true)
#define FIREBASE_AUTH    ""

// --- Pin LoRa SX1278 (Penerima) ---
#define LORA_SCK   16
#define LORA_MISO  17
#define LORA_MOSI   5
#define LORA_NSS   18
#define LORA_RST   23
#define LORA_DIO0  22
#define LORA_FREQ  433E6  // Harus sama dengan pengirim (433 MHz)

// --- Pin Indikator LED & Buzzer ---
#define LED_GREEN  25
#define LED_YELLOW 33
#define LED_RED    32
#define BUZZER_PIN 15

// --- Ambang batas level air (0 - 10, interval 3 cm -> maks 30 cm) ---
#define CM_PER_LEVEL     3    // 1 level = 3 cm (10 level = 30 cm)
#define MIN_CM_TO_UPDATE 0    // 0 = update semua pembacaan (0..30 cm)
#define LEVEL_WASPADA    4    // Level 4..6 (12..18 cm) -> Kuning
#define LEVEL_BAHAYA     7    // Level 7..10 (21..30 cm) -> Merah + Buzzer

// --- Interval deteksi koneksi ---
#define TX_TIMEOUT_MS      10000  // Pengirim dianggap putus jika >10 detik tidak kirim LoRa
#define HEARTBEAT_MS        5000  // Penerima kirim status hidup ke Firebase tiap 5 detik

bool isWebConnected = false;
unsigned long lastLoRaMillis = 0;
unsigned long lastHeartbeatMillis = 0;
String lastKodeBiner = "0";

void setIndikator(int level) {
  if (level >= LEVEL_BAHAYA) {
    digitalWrite(LED_GREEN, LOW);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_RED, HIGH);
    digitalWrite(BUZZER_PIN, HIGH);
  } else if (level >= LEVEL_WASPADA) {
    digitalWrite(LED_GREEN, LOW);
    digitalWrite(LED_YELLOW, HIGH);
    digitalWrite(LED_RED, LOW);
    digitalWrite(BUZZER_PIN, LOW);
  } else {
    digitalWrite(LED_GREEN, HIGH);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_RED, LOW);
    digitalWrite(BUZZER_PIN, LOW);
  }
}

// Mengambil angka level dari payload pengirim: "LEVEL:3,BITS:0x7"
int parseLevel(const String& payload) {
  int idx = payload.indexOf("LEVEL:");
  if (idx == -1) return -1;
  int commaIdx = payload.indexOf(',', idx);
  String valStr = (commaIdx == -1)
                    ? payload.substring(idx + 6)
                    : payload.substring(idx + 6, commaIdx);
  return valStr.toInt();
}

// Kirim kode biner + status pengirim (tx: 1/0) + timestamp server Firebase (ts)
bool kirimKeFirebase(const String& kodeBiner, bool txOnline) {
  if (WiFi.status() != WL_CONNECTED) {
    isWebConnected = false;
    Serial.println("[WEB] Tidak terhubung ke WiFi/Web!");
    return false;
  }

  WiFiClientSecure client;
  client.setInsecure();

  HTTPClient http;
  String url = String(FIREBASE_HOST) + "/ews/sensor.json";
  if (String(FIREBASE_AUTH).length() > 0) {
    url += "?auth=" + String(FIREBASE_AUTH);
  }

  http.begin(client, url);
  http.addHeader("Content-Type", "application/json");

  // Payload ringkas: k=kode biner, tx=status pengirim (1/0), ts=waktu server Firebase
  String json = "{\"k\":\"" + kodeBiner + "\",\"tx\":" + String(txOnline ? 1 : 0) + ",\"ts\":{\".sv\":\"timestamp\"}}";

  int httpCode = http.PUT(json);
  http.end();

  if (httpCode > 0 && httpCode < 300) {
    isWebConnected = true;
    Serial.println("[WEB] Update OK -> k=" + kodeBiner + " tx=" + String(txOnline ? 1 : 0));
    return true;
  } else {
    isWebConnected = false;
    Serial.println("[WEB] Gagal kirim ke Firebase, kode: " + String(httpCode));
    return false;
  }
}

void setup() {
  Serial.begin(115200);

  pinMode(LED_GREEN, OUTPUT);
  pinMode(LED_YELLOW, OUTPUT);
  pinMode(LED_RED, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  setIndikator(0);

  // Koneksi ke WiFi
  Serial.print("Menghubungkan ke WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  int retry = 0;
  while (WiFi.status() != WL_CONNECTED && retry < 20) {
    delay(500);
    Serial.print(".");
    retry++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    isWebConnected = true;
    Serial.println("\n[WEB] WiFi terhubung! IP: " + WiFi.localIP().toString());
  } else {
    isWebConnected = false;
    Serial.println("\n[WEB] WiFi belum terhubung (lanjut mode offline).");
  }

  // Setup SPI & LoRa SX1278
  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_NSS);
  LoRa.setPins(LORA_NSS, LORA_RST, LORA_DIO0);

  if (!LoRa.begin(LORA_FREQ)) {
    Serial.println("Gagal inisialisasi LoRa SX1278 Penerima!");
    while (true) delay(1000);
  }
  Serial.println("LoRa Penerima siap menerima data.");
}

void loop() {
  unsigned long now = millis();

  int packetSize = LoRa.parsePacket();
  if (packetSize > 0) {
    String payload = "";
    while (LoRa.available()) {
      payload += (char)LoRa.read();
    }
    payload.trim();

    int rssi = LoRa.packetRssi();
    int level = parseLevel(payload);

    if (level >= 0) {
      lastLoRaMillis = now;
      int tinggiCm = level * CM_PER_LEVEL;
      lastKodeBiner = String(level, BIN);

      Serial.print("Diterima: " + payload);
      Serial.print(" | Level: " + String(level) + " (" + String(tinggiCm) + " cm)");
      Serial.print(" | Kode Biner: " + lastKodeBiner);
      Serial.print(" | RSSI: " + String(rssi));
      Serial.println(WiFi.status() == WL_CONNECTED ? " | Web: TERHUBUNG" : " | Web: TERPUTUS");

      setIndikator(level);

      if (tinggiCm >= MIN_CM_TO_UPDATE) {
        kirimKeFirebase(lastKodeBiner, true);
        lastHeartbeatMillis = now;
      }
    }
  }

  // Heartbeat tiap 5 detik agar web tahu Penerima hidup & Pengirim masih kirim atau putus
  if (now - lastHeartbeatMillis >= HEARTBEAT_MS) {
    lastHeartbeatMillis = now;
    bool txOnline = (lastLoRaMillis > 0) && (now - lastLoRaMillis <= TX_TIMEOUT_MS);
    kirimKeFirebase(lastKodeBiner, txOnline);
  }
}
