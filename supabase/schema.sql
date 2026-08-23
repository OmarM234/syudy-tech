-- ==========================================================
-- شغّل الكود ده في Supabase من: SQL Editor -> New query -> Run
-- ==========================================================

-- جدول بيانات الطالب/الدكتور الإضافية (فوق نظام auth الجاهز في Supabase)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  role text default 'student', -- student | doctor | admin
  faculty text,
  division text,       -- الشعبة، مثلاً: الشعبة الزراعية
  academic_year text,  -- الفرقة، مثلاً: الفرقة الثانية
  avatar_url text,
  created_at timestamp with time zone default now()
);

-- جدول المواد الدراسية
create table subjects (
  id uuid default gen_random_uuid() primary key,
  code text,              -- مثلاً AGR206
  name text not null,
  term text,              -- ترم 1 / ترم 2
  academic_year text,     -- الفرقة اللي المادة ليها
  division text,
  doctor_id uuid references profiles(id),
  created_at timestamp with time zone default now()
);

-- جدول التقدم الأسبوعي لكل طالب في كل مادة
create table progress (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references profiles(id) on delete cascade,
  subject_id uuid references subjects(id) on delete cascade,
  hours_studied numeric default 0,
  percent_complete numeric default 0,
  updated_at timestamp with time zone default now()
);

-- جدول الملخصات
create table summaries (
  id uuid default gen_random_uuid() primary key,
  subject_id uuid references subjects(id) on delete cascade,
  uploaded_by uuid references profiles(id),
  title text not null,
  file_url text,
  is_approved boolean default false,
  rating numeric default 0,
  created_at timestamp with time zone default now()
);

-- جدول أسئلة المنتدى
create table forum_posts (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references profiles(id),
  title text not null,
  body text,
  subject_id uuid references subjects(id),
  created_at timestamp with time zone default now()
);

-- تفعيل الحماية (كل طالب يشوف بياناته بس، والمحتوى العام يشوفه الكل)
alter table profiles enable row level security;
alter table subjects enable row level security;
alter table progress enable row level security;
alter table summaries enable row level security;
alter table forum_posts enable row level security;

create policy "الكل يقدر يشوف بياناته الشخصية" on profiles
  for select using (auth.uid() = id);
create policy "المستخدم يعدل بياناته بس" on profiles
  for update using (auth.uid() = id);

create policy "الكل يشوف المواد" on subjects
  for select using (true);

create policy "الطالب يشوف تقدمه بس" on progress
  for select using (auth.uid() = student_id);
create policy "الطالب يعدل تقدمه بس" on progress
  for all using (auth.uid() = student_id);

create policy "الكل يشوف الملخصات المعتمدة" on summaries
  for select using (is_approved = true or auth.uid() = uploaded_by);
create policy "المستخدم يرفع ملخص" on summaries
  for insert with check (auth.uid() = uploaded_by);

create policy "الكل يشوف أسئلة المنتدى" on forum_posts
  for select using (true);
create policy "المستخدم يضيف سؤال" on forum_posts
  for insert with check (auth.uid() = author_id);
