"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [subjectsCount, setSubjectsCount] = useState(0);
  const [summariesCount, setSummariesCount] = useState(0);
  const [hoursTotal, setHoursTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    setProfile(profileData);

    // عدد المواد المطابقة لفرقة وشعبة الطالب
    if (profileData) {
      const { count: subjCount } = await supabase
        .from("subjects")
        .select("*", { count: "exact", head: true })
        .eq("academic_year", profileData.academic_year)
        .eq("division", profileData.division);
      setSubjectsCount(subjCount || 0);

      const { count: sumCount } = await supabase
        .from("summaries")
        .select("*", { count: "exact", head: true })
        .eq("uploaded_by", user.id);
      setSummariesCount(sumCount || 0);

      const { data: progressRows } = await supabase
        .from("progress")
        .select("hours_studied")
        .eq("student_id", user.id);
      const total = (progressRows || []).reduce(
        (sum, row) => sum + Number(row.hours_studied || 0),
        0
      );
      setHoursTotal(total);
    }

    setLoading(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-slate-400 text-sm">جاري التحميل...</p>
      </main>
    );
  }

  const quickLinks = [
    { label: "الأعضاء", icon: "👥", href: "/members" },
    { label: "بومودورو", icon: "⏱️", href: "/pomodoro" },
    { label: "امتحانات", icon: "🏅", href: "/exams" },
    { label: "الجدول", icon: "📖", href: "/schedule" },
    { label: "المكتبة", icon: "📗", href: "/library" },
    { label: "فيديوهات", icon: "🎥", href: "/videos" },
  ];

  return (
    <main className="min-h-screen pb-24">
      {/* الهيدر */}
      <header className="flex items-center justify-between px-6 pt-8 pb-4">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            طلاب التكنولوجيا والتنمية
          </h1>
          <p className="text-sm text-slate-500">
            {profile?.division || "الشعبة"}
          </p>
        </div>
        <div className="w-11 h-11 bg-leaf/10 rounded-xl flex items-center justify-center text-xl">
          🌱
        </div>
      </header>

      {/* بطاقة الترحيب والإحصائيات */}
      <div className="mx-4 rounded-3xl bg-gradient-to-br from-brand-600 to-brand-700 text-white p-6">
        <div className="flex justify-between items-start mb-1">
          <span className="text-white/70 text-sm">
            أهلاً، {profile?.full_name || "طالب"}
          </span>
          <span className="bg-white/15 text-xs px-3 py-1.5 rounded-lg">
            الملف الشخصي
          </span>
        </div>
        <h2 className="text-xl font-extrabold mt-2">
          {profile?.academic_year || "الفرقة"}
        </h2>
        <p className="text-white/70 text-sm mt-1">الترم الثاني • 2026</p>

        <div className="grid grid-cols-3 gap-3 mt-6">
          <StatCard icon="📄" value={summariesCount} label="ملخصات" />
          <StatCard icon="⏰" value={hoursTotal} label="ساعات" />
          <StatCard icon="📘" value={subjectsCount} label="المواد" />
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-sm mb-2">
            <span>0%</span>
            <span className="text-white/80">التقدم الأسبوعي</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full" style={{ width: "0%" }} />
          </div>
        </div>
      </div>

      {/* روابط سريعة */}
      <div className="grid grid-cols-4 gap-3 px-4 mt-6">
        {quickLinks.map((link) => (
          <button
            key={link.label}
            className="bg-white rounded-2xl py-4 flex flex-col items-center gap-2 shadow-sm border border-slate-100"
          >
            <span className="text-xl">{link.icon}</span>
            <span className="text-xs text-slate-700">{link.label}</span>
          </button>
        ))}
      </div>

      {subjectsCount === 0 && (
        <p className="text-center text-slate-400 text-sm mt-8 px-6">
          لسه مفيش مواد مضافة لفرقتك — هتتظهر هنا أول ما الدكتور أو الأدمن يضيفها من لوحة التحكم.
        </p>
      )}
    </main>
  );
}

function StatCard({ icon, value, label }) {
  return (
    <div className="bg-white/10 rounded-2xl py-4 text-center">
      <div className="text-lg mb-1">{icon}</div>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-xs text-white/70 mt-0.5">{label}</div>
    </div>
  );
}
