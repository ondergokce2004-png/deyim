# Güvenlik Spesifikasyonu — Deyim Oyunu Puanlama Sıralaması

## 1. Veri Değişmezleri
- `/puanlar/{puanId}` koleksiyonunda öğrenci adı, numara veya kişisel veri tutulmaz.
- Yalnızca doğrulanmış Google hesabı (`email_verified == true`) ile oturum açan kullanıcılar `ownerId == request.auth.uid` ile kayıt oluşturabilir veya kendi kaydını silebilir.
- Her kayıt tam olarak 11 izinli alanı içermelidir; gölge alan kabul edilmez.
- `puan` tam sayı ve `0..5000`, `dogruSayisi` ve `yanlisSayisi` `0..20` ve toplamları `<= 20`, `enYuksekSeri <= dogruSayisi` olmalıdır.
- `createdAt` yalnızca `request.time` kabul edilir.
- Oluşturulan puan kayıtları güncellenemez (`update: if false`).
- `allow list` kuralı `resource.data.gorunur == true` koşulunu zorunlu kılar.
