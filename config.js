// config.js - settings you edit
// ===== Table setup: add a column here AND in server.py TABLES =====
var CFG = {
  data: [
    {k:'topic', l:'หัวข้อการเรียน'},
    {k:'image', l:'รูปภาพขยายความ', t:'image'},
    {k:'link',  l:'ทดสอบ', t:'link'}
  ],
  transcripts: [
    {k:'text', l:'Text'}
  ]
};

// Supabase: Project Settings > API
var SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
var SUPABASE_KEY = 'YOUR-ANON-PUBLIC-KEY';
var BUCKET = 'a4-files';
