# Node.js + Express + MongoDB – Ekle / Sil / Güncelle

Basit bir **öğrenci kayıt** uygulaması. Node.js, Express ve MongoDB (resmi `mongodb` sürücüsü) ile
kayıt **ekleme**, **listeleme**, **güncelleme** ve **silme** işlemleri yapar.

## API

| Metot  | Adres                    | İşlem                 |
|--------|--------------------------|-----------------------|
| GET    | `/api/ogrenciler`        | Tüm kayıtları listele |
| POST   | `/api/ogrenciler`        | Yeni kayıt ekle (`insertOne`) |
| PUT    | `/api/ogrenciler/:id`    | Kaydı güncelle (`updateOne`)  |
| DELETE | `/api/ogrenciler/:id`    | Kaydı sil (`deleteOne`)       |

Gövde (JSON): `{ "ad": "Ali", "soyad": "Yılmaz", "numara": "123" }`

## Kurulum

```bash
npm install
cp .env.example .env   # MONGODB_URI değerini kendi MongoDB Atlas adresinle değiştir
npm start              # http://localhost:3000
```

## Yayın

Proje Vercel üzerinde yayınlanır. Vercel proje ayarlarında `MONGODB_URI` ortam değişkeni tanımlanmalıdır.

## Kaynaklar

- https://www.w3schools.com/nodejs/nodejs_mongodb.asp
- https://nodejs.org/learn
