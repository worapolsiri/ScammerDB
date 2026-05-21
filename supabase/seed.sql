-- 25 realistic Thai scam mock entries for ScammerDB demo
-- Phone numbers, bank accounts, etc. are FAKE — for demo only.

insert into public.reports (type, value, description, scam_category, risk_score, verified, created_at) values
('phone',        '02-123-4567',       'อ้างเป็นเจ้าหน้าที่ DSI โทรมาแจ้งว่าพัวพันคดีฟอกเงิน ให้โอนเงินไปบัญชีกลางเพื่อตรวจสอบ', 'call_center',     95, true,  now() - interval '2 days'),
('phone',        '02-123-4567',       'โทรซ้ำ บอกว่าเป็นตำรวจ ปปง. ขู่จะจับ ให้โอนเงินยืนยันบริสุทธิ์',                         'call_center',     95, false, now() - interval '5 hours'),
('phone',        '081-234-5678',      'อ้างเป็นไปรษณีย์ไทย แจ้งพัสดุตกค้าง กดลิงก์แล้วถูกดูดเงินออกจากบัญชี',                  'phishing',        90, true,  now() - interval '7 days'),
('phone',        '063-555-7890',      'ชวนลงทุน forex อ้างผลตอบแทน 30% ต่อเดือน โอนเงินแล้วถอนไม่ได้',                       'fake_investment', 92, true,  now() - interval '14 days'),
('phone',        '099-888-1212',      'โพสต์รับสมัครงานออนไลน์ กดไลก์รับเงิน สุดท้ายให้โอนเงินค่ามัดจำงาน',                  'online_job',      88, false, now() - interval '3 days'),
('phone',        '062-444-3333',      'ทักมาคุยแบบโรแมนติก อ้างเป็นทหารอเมริกัน ขอยืมเงินค่าเดินทางมาไทย',                    'romance',         85, false, now() - interval '10 days'),
('bank_account', '123-4-56789-0',     'ส่งสลิปโอนเงินปลอม หลอกซื้อของออนไลน์แล้วไม่ส่งของ',                                'fake_slip',       80, true,  now() - interval '1 day'),
('bank_account', '987-6-54321-0',     'รับโอนเงินจากเหยื่อ scam call center แล้วปิดบัญชีหนี',                              'call_center',     93, true,  now() - interval '4 days'),
('bank_account', '555-1-23456-7',     'อ้างขายของถูกในเฟซบุ๊ก โอนแล้วบล็อกหนี',                                            'fake_slip',       82, false, now() - interval '6 days'),
('bank_account', '111-2-33445-5',     'รับเงินค่าลงทุน crypto ปลอม pump & dump แล้วเชิดเงินหนี',                           'fake_investment', 90, false, now() - interval '12 days'),
('line_id',      '@easyloan2024',     'ปล่อยเงินกู้นอกระบบ อ้างไม่ต้องค้ำ ดอกเบี้ยโหด ขู่ประจาน',                          'other',           75, false, now() - interval '8 days'),
('line_id',      'investpro_th',      'ห้องลงทุนหุ้นต่างประเทศ ลงเงินแล้วถอนไม่ได้ ปิดห้องหนี',                            'fake_investment', 88, true,  now() - interval '15 days'),
('line_id',      'lover_jenny_us',    'โรแมนซ์สแกม อ้างทำงานแท่นขุดน้ำมัน ขอความช่วยเหลือทางการเงิน',                       'romance',         86, false, now() - interval '20 days'),
('line_id',      'shop_branded_real', 'ขายของแบรนด์เนมราคาถูก โอนแล้วได้ของปลอม/ไม่ได้ของเลย',                           'fake_slip',       70, false, now() - interval '2 days'),
('facebook',     'fb.com/superwinlotto',  'เพจหวยออนไลน์ปลอม ชวนซื้อหวย ออกผลปลอม ถอนเงินไม่ได้',                            'other',           78, true,  now() - interval '11 days'),
('facebook',     'fb.com/parttime.daily',  'เพจรับสมัครงาน part-time กดไลก์/กดติดตาม รับเงินวันละ 1,500 บาท ขอ KYC แล้วดูดเงิน', 'online_job',      90, true,  now() - interval '1 day'),
('facebook',     'fb.com/cryptoking.th',  'เพจเทรด crypto สอนรวยทางลัด ชวนลงทุนผ่านลิงก์ปลอม',                              'fake_investment', 87, false, now() - interval '9 days'),
('facebook',     'fb.com/love.from.uk',  'โปรไฟล์ปลอมอ้างเป็นวิศวกรชาวอังกฤษ โรแมนซ์สแกมขอเงินค่าศุลกากร',                  'romance',         84, false, now() - interval '17 days'),
('url',          'http://thaipost-track.com/parcel',   'ลิงก์ปลอมเลียนแบบไปรษณีย์ไทย ขอข้อมูลบัตรเครดิตเพื่อ "ชำระค่าพัสดุ"',          'phishing',        96, true,  now() - interval '3 hours'),
('url',          'http://krungthai-secure-login.net',  'ลิงก์ฟิชชิงปลอมเป็นธนาคารกรุงไทย หลอกเอา username/password',                   'phishing',        98, true,  now() - interval '6 hours'),
('url',          'http://scb-easy-verify.app',         'หน้าเว็บปลอม SCB Easy ขอ OTP เพื่อ "ยืนยันบัญชี"',                              'phishing',        97, true,  now() - interval '1 day'),
('url',          'http://lazada-promo-2024.shop',      'เลียนแบบ Lazada ลด 80% หลอกกรอกข้อมูลบัตร',                                     'phishing',        92, false, now() - interval '4 days'),
('url',          'http://forex-thaipro.net',           'เว็บเทรด forex ปลอม โอนเงินแล้วเว็บหายไป',                                       'fake_investment', 89, false, now() - interval '13 days'),
('phone',        '02-999-8888',                        'อ้างเป็นเจ้าหน้าที่ศุลกากร แจ้งพัสดุจากต่างประเทศมีของผิดกฎหมาย ให้โอนค่าปรับ',  'call_center',     94, true,  now() - interval '2 days'),
('bank_account', '777-8-99001-1',                      'รับโอนค่าสินค้าที่ไม่มีอยู่จริง โพสต์ขาย iPhone ราคาถูก',                       'fake_slip',       76, false, now() - interval '5 days');
