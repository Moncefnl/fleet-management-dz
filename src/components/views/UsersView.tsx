import React, { useState } from 'react';
import {
  UserPlus,
  CheckCircle2,
  Filter,
  Shield,
  Check,
  X,
  Users,
  UserCog,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole, MilitaryRank, SecurityClearance } from '../../types';
import {
  ROLE_PERMISSIONS,
  getRoleMeta,
  ALGERIAN_RANK_CATEGORIES,
  getRankCategory,
  getDefaultRoleForRank,
  createInitialsAvatar,
} from '../../utils/permissions';

export const UsersView: React.FC = () => {
  const { users, currentUser, setCurrentUser, addUser, hasPermission, showToast } = useApp();

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('fleet_commander');
  const [militaryRank, setMilitaryRank] = useState<MilitaryRank>('عقيد');
  const [militaryId, setMilitaryId] = useState(`DZ-${Math.floor(100000 + Math.random() * 900000)}`);
  const [securityClearance, setSecurityClearance] = useState<SecurityClearance>('TOP_SECRET');
  const [phone, setPhone] = useState('+213 55 ');
  const [unit, setUnit] = useState('الناحية العسكرية الأولى - لواء الإسناد والعتاد');

  const handleRankChange = (newRank: MilitaryRank) => {
    setMilitaryRank(newRank);
    const suggestedRole = getDefaultRoleForRank(newRank);
    setRole(suggestedRole);
    if (newRank === 'لواء' || newRank === 'عميد' || newRank === 'عقيد') {
      setSecurityClearance('TOP_SECRET');
    } else if (newRank === 'مقدم' || newRank === 'رائد' || newRank === 'نقيب') {
      setSecurityClearance('SECRET');
    } else if (
      newRank === 'ملازم أول' ||
      newRank === 'ملازم' ||
      newRank === 'مساعد أول' ||
      newRank === 'مساعد' ||
      newRank === 'رقيب أول' ||
      newRank === 'رقيب'
    ) {
      setSecurityClearance('CONFIDENTIAL');
    } else {
      setSecurityClearance('RESTRICTED');
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      showToast('يرجى ملء جميع الحقول الإلزامية', 'error');
      return;
    }

    const roleMeta = getRoleMeta(role);

    addUser({
      name,
      email,
      role,
      roleTitleArabic: roleMeta.label,
      militaryRank,
      militaryId,
      securityClearance,
      unit,
      department: unit,
      phone,
      avatar: createInitialsAvatar(name),
    });

    setName('');
    setEmail('');
    setMilitaryId(`DZ-${Math.floor(100000 + Math.random() * 900000)}`);
    setShowAddUserModal(false);
    showToast('تم تسجيل الضابط وإدراجه بنجاح ضمن مصفوفة الصلاحيات العسكرية', 'success');
  };

  const filteredUsers = users.filter((u) => {
    if (selectedCategoryFilter === 'all') return true;
    const cat = getRankCategory(u.militaryRank);
    return cat.id === selectedCategoryFilter;
  });

  const matrixKeys = [
    { key: 'canManageVehicles', label: 'إضافة/تعديل وحذف المركبات التكتيكية' },
    { key: 'canCreateFaults', label: 'تسجيل بلاغات الأعطال الميدانية' },
    { key: 'canAssignFaults', label: 'تكليف فنيي الصيانة وإسناد المهام' },
    { key: 'canUpdateFaultStatus', label: 'اعتماد إصلاح الأعطال وتحديث الحالة' },
    { key: 'canScheduleReviews', label: 'جدولة مواعيد الفحص والمراجعات' },
    { key: 'canConductReviews', label: 'تعبئة واعتماد بنود قائمة الفحص الفني' },
    { key: 'canViewAnalytics', label: 'الاطلاع على التقارير وإحصائيات الجاهزية' },
    { key: 'canViewAuditLogs', label: 'سجلات التدقيق الأمني (Audit Logs)' },
    { key: 'canManageUsers', label: 'إدارة حسابات الضباط وتعيين الصلاحيات' },
  ] as const;

  const rolesList: { id: UserRole; title: string; desc: string; rankLevel: string }[] = [
    {
      id: 'fleet_commander',
      title: 'الضباط الكبار والقادة',
      rankLevel: 'لواء، عميد، عقيد، مقدم، رائد',
      desc: 'صلاحيات قيادية كاملة لإدارة النظام، اعتماد التقارير، والاطلاع على الإحصائيات وسجلات التدقيق (Audit Logs)',
    },
    {
      id: 'operations_officer',
      title: 'الضباط الأعوان',
      rankLevel: 'نقيب، ملازم أول، ملازم',
      desc: 'إدارة العمليات التكتيكية، جدولة المراجعات، ومتابعة بلاغات الأعطال وتوجيه الفرق',
    },
    {
      id: 'maintenance_tech',
      title: 'ضباط الصف (فحص وصيانة)',
      rankLevel: 'مساعد أول، مساعد، رئيس رقيب، رقيب أول، رقيب، وكيل رقيب',
      desc: 'تسجيل وفحص الأعطال دورياً، إجراء الفحص الفني الشامل، ومتابعة قطع الغيار والصلاحية',
    },
    {
      id: 'military_driver',
      title: 'رجال الصف (سائقون وحاملو عهدة)',
      rankLevel: 'عريف أول، عريف، جندي أول، جندي',
      desc: 'تسجيل حالة المركبة اليومية، بلاغات الأعطال الميدانية، وقراءة العداد وتتبع المسارات',
    },
  ];

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#121214] p-4 sm:p-6 rounded-2xl border border-[#27272A] shadow-xs overflow-hidden">
        <div className="min-w-0 w-full sm:flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 shrink-0 max-w-full truncate">
              الهيكل القيادي والرتب الجزائرية الرسمية
            </span>
            <span className="text-xs text-[#71717A] hidden sm:inline">•</span>
            <span className="text-xs text-[#A1A1AA]">نظام الصلاحيات والأدوار العسكري (RBAC)</span>
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white font-['Cairo']">
            إدارة الضباط والمستخدمين والصلاحيات ({users.length})
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
            توزيع الأدوار العسكرية وفق التنظيم الجزائري الرسمي، التحقق من مستويات التصريح الأمني، ومحاكاة التبديل بين الرتب في الميدان.
          </p>
        </div>

        {hasPermission('canManageUsers') && (
          <button
            type="button"
            onClick={() => {
              setMilitaryId(`DZ-${Math.floor(100000 + Math.random() * 900000)}`);
              setShowAddUserModal(true);
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-all border border-emerald-600/30 shrink-0 whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>إضافة ضابط / مستخدم جديد</span>
          </button>
        )}
      </div>

      {/* Algerian Military Rank Categories Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {ALGERIAN_RANK_CATEGORIES.map((cat) => {
          const count = users.filter((u) => (cat.ranks as string[]).includes(u.militaryRank || '')).length;
          const isFilterActive = selectedCategoryFilter === cat.id;

          return (
            <div
              key={cat.id}
              onClick={() => setSelectedCategoryFilter(isFilterActive ? 'all' : cat.id)}
              className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer bg-[#121214] flex flex-col justify-between min-w-0 overflow-hidden ${
                isFilterActive
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                  : 'border-[#27272A] hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border shrink-0 whitespace-nowrap max-w-full truncate ${cat.badgeStyle}`}>
                    {cat.titleArabic}
                  </span>
                  <span className="text-xs font-mono font-bold text-zinc-400 shrink-0 whitespace-nowrap">
                    {count} أفراد
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-zinc-300 mb-1">{cat.categoryDesc}</p>
                <p className="text-[10px] text-[#A1A1AA] leading-relaxed line-clamp-2">{cat.scopeSummary}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#27272A] flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                <span className="truncate min-w-0">
                  الدور: <strong className="text-zinc-200">{cat.defaultRoleTitle}</strong>
                </span>
                {isFilterActive ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Filter className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Military RBAC Permissions Matrix Table */}
      <div className="bg-[#121214] rounded-2xl p-4 sm:p-5 border border-[#27272A] shadow-xs overflow-hidden min-w-0 w-full">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2 border-b border-[#27272A]">
          <div className="min-w-0">
            <h3 className="font-bold text-sm text-white font-['Cairo'] flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">مصفوفة الصلاحيات العسكرية الرسمية (RBAC Matrix)</span>
            </h3>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              تحديد دقيق ومقيد للمهام الميدانية والعملياتية بناءً على الهرم القيادي والرتب
            </p>
          </div>
          <span
            dir="ltr"
            className="text-xs text-emerald-400 bg-emerald-950/70 border border-emerald-800/50 px-2.5 py-0.5 rounded-full font-mono font-bold shrink-0 whitespace-nowrap"
          >
            ALGERIA-MOD-V3.2
          </span>
        </div>

        <div className="w-full max-w-full overflow-x-auto custom-scrollbar">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#18181B] text-[#A1A1AA] font-bold border-b border-[#27272A]">
              <tr>
                <th className="p-3 text-white font-['Cairo'] whitespace-nowrap">الصلاحية / الإجراء التكتيكي</th>
                {rolesList.map((r) => (
                  <th key={r.id} className="p-3 text-center whitespace-nowrap">
                    <span className="block font-bold text-white font-['Cairo']">{r.title}</span>
                    <span className="block text-[10px] text-zinc-400 font-normal">{r.rankLevel}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]">
              {matrixKeys.map((item) => (
                <tr key={item.key} className="hover:bg-[#18181B]/50 transition-colors">
                  <td className="p-3 text-zinc-300 font-medium whitespace-nowrap">{item.label}</td>
                  {rolesList.map((r) => {
                    const allowed = ROLE_PERMISSIONS[r.id]?.[item.key];
                    return (
                      <td key={r.id} className="p-3 text-center">
                        {allowed ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/10 text-rose-500/60 border border-rose-500/20">
                            <X className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Users Grid */}
      <div>
        <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
          <h3 className="font-bold text-sm text-white font-['Cairo'] flex items-center gap-2 min-w-0">
            <Users className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">قائمة الضباط والأفراد المسجلين بالمنظومة ({filteredUsers.length})</span>
          </h3>
          {selectedCategoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedCategoryFilter('all')}
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1 shrink-0"
            >
              <span>إلغاء التصفية وعرض الكل</span>
              <X className="w-3.5 h-3.5 shrink-0" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredUsers.map((user) => {
            const isCurrent = currentUser.id === user.id;
            const roleMeta = getRoleMeta(user.role);
            const rankCat = getRankCategory(user.militaryRank);

            return (
              <div
                key={user.id}
                className={`bg-[#121214] rounded-2xl p-4 shadow-xs border transition-all flex flex-col justify-between min-w-0 overflow-hidden ${
                  isCurrent
                    ? 'border-emerald-500/60 ring-2 ring-emerald-500/20'
                    : 'border-[#27272A] hover:border-gray-700'
                }`}
              >
                <div>
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-emerald-500/30 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-sm text-white truncate">{user.name}</h4>
                        <p className="text-[11px] text-[#71717A] font-mono flex flex-wrap items-center gap-1">
                          <strong className="text-emerald-400">{user.militaryRank}</strong>
                          <span>•</span>
                          <span dir="ltr">{user.militaryId}</span>
                        </p>
                      </div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border shrink-0 whitespace-nowrap ${roleMeta.badgeColor}`}>
                      {roleMeta.label}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#E4E4E7] py-2.5 border-y border-[#27272A] mb-3">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#71717A] shrink-0">فئة الرتبة:</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold border shrink-0 whitespace-nowrap ${rankCat.badgeStyle}`}>
                        {rankCat.titleArabic}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#71717A] shrink-0">الوحدة العسكرية:</span>
                      <span className="font-semibold text-white truncate min-w-0">{user.unit || user.department || 'القيادة العامة'}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#71717A] shrink-0">مستوى التصريح:</span>
                      <span dir="ltr" className="font-mono text-emerald-400 text-[11px] font-bold shrink-0">
                        {user.securityClearance || 'SECRET'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#71717A] shrink-0">الهاتف / المراسلة:</span>
                      <span className="font-mono text-zinc-300 text-[11px] truncate min-w-0" dir="ltr">
                        {user.phone || '+213 550 00 00 00'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#71717A] shrink-0">البريد العسكري:</span>
                      <span className="font-mono text-zinc-400 text-[11px] truncate min-w-0" dir="ltr">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  {isCurrent ? (
                    <div className="w-full py-2 text-center text-xs font-bold text-emerald-300 bg-emerald-950/60 rounded-xl border border-emerald-800/50 flex items-center justify-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      <span>الجلسة النشطة حالياً في النظام</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentUser(user);
                        showToast(`تم تبديل الجلسة النشطة إلى: ${user.militaryRank} / ${user.name}`, 'info');
                      }}
                      className="w-full py-2 text-center text-xs font-bold text-[#E4E4E7] bg-[#18181B] hover:bg-[#27272A] rounded-xl transition-all border border-[#27272A] flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <UserCog className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="truncate">تبديل والعمل بصلاحية هذا المستخدم</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add User Modal with Categorized Algerian Ranks */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-[#27272A] bg-[#0A0A0B] flex justify-between items-center gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-white font-['Cairo'] truncate">
                    إدراج ضابط / مستخدم جديد بالرتب الجزائرية الرسمية
                  </h3>
                  <p className="text-[11px] text-[#A1A1AA] truncate">توليد الصلاحيات والمصادقة الأمنية تلقائياً</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                aria-label="إغلاق"
                className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-[#18181B] transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4 text-xs overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 font-bold mb-1">الاسم الكامل *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: عبد الحكيم بلقاسم"
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 font-bold mb-1">البريد الإلكتروني العسكري *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="belkacem@mdn.dz"
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Categorized Algerian Ranks Select */}
              <div>
                <label className="block text-zinc-400 font-bold mb-1">
                  الرتبة العسكرية الرسمية (الجيش الوطني الشعبي الجزائري) *
                </label>
                <select
                  value={militaryRank}
                  onChange={(e) => handleRankChange(e.target.value as MilitaryRank)}
                  className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-['Cairo']"
                >
                  <optgroup label="الضباط العمداء والسامون (القادة)">
                    <option value="لواء">لواء (Général-Major)</option>
                    <option value="عميد">عميد (Général)</option>
                    <option value="عقيد">عقيد (Colonel)</option>
                    <option value="مقدم">مقدم (Lieutenant-Colonel)</option>
                    <option value="رائد">رائد (Commandant / Major)</option>
                  </optgroup>
                  <optgroup label="الضباط الأعوان">
                    <option value="نقيب">نقيب (Capitaine)</option>
                    <option value="ملازم أول">ملازم أول (Lieutenant)</option>
                    <option value="ملازم">ملازم (Sous-Lieutenant)</option>
                  </optgroup>
                  <optgroup label="ضباط الصف (الفحص والصيانة)">
                    <option value="مساعد أول">مساعد أول (Adjudant-Chef)</option>
                    <option value="مساعد">مساعد (Adjudant)</option>
                    <option value="رئيس رقيب">رئيس رقيب (Sergent-Major)</option>
                    <option value="رقيب أول">رقيب أول (Sergent-Chef)</option>
                    <option value="رقيب">رقيب (Sergent)</option>
                    <option value="وكيل رقيب">وكيل رقيب (Caporal-Chef Transition)</option>
                  </optgroup>
                  <optgroup label="رجال الصف (السائقون والميدان)">
                    <option value="عريف أول">عريف أول (Caporal-Chef)</option>
                    <option value="عريف">عريف (Caporal)</option>
                    <option value="جندي أول">جندي أول (Djoundi 1ère Classe)</option>
                    <option value="جندي">جندي (Djoundi)</option>
                  </optgroup>
                </select>
                <p className="text-[11px] text-emerald-400 mt-1">
                  تم ضبط الدور والتصريح الأمني تلقائياً بناءً على فئة الرتبة: {getRankCategory(militaryRank).titleArabic}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 font-bold mb-1">الدور والصلاحية (RBAC)</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="fleet_commander">قائد الأسطول (صلاحيات قيادية كاملة)</option>
                    <option value="operations_officer">مسؤول العمليات والتحركات</option>
                    <option value="maintenance_tech">فني صيانة معتمد / فحص فني</option>
                    <option value="military_driver">سائق عسكري / حامل عهدة</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 font-bold mb-1">التصريح الأمني</label>
                  <select
                    value={securityClearance}
                    onChange={(e) => setSecurityClearance(e.target.value as SecurityClearance)}
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="TOP_SECRET">سري للغاية TOP SECRET</option>
                    <option value="SECRET">سري SECRET</option>
                    <option value="CONFIDENTIAL">خاص CONFIDENTIAL</option>
                    <option value="RESTRICTED">مقيد RESTRICTED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 font-bold mb-1">الرقم العسكري (Matricule)</label>
                  <input
                    type="text"
                    value={militaryId}
                    onChange={(e) => setMilitaryId(e.target.value)}
                    dir="ltr"
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 font-bold mb-1">رقم الهاتف العسكري الميداني</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+213 550 00 00 00"
                    className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 font-bold mb-1">الوحدة العسكرية / اللواء / الناحية</label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="مثال: الناحية العسكرية الأولى - لواء الإسناد والعتاد"
                  className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#0A0A0B] border border-[#27272A] text-zinc-400 text-[11px] flex items-start gap-2">
                <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  سيتم تسجيل هذه الإضافة وتوثيقها تلقائياً في سجلات التدقيق الأمني (Audit Logs) وتوليد بصمة التشفير الرقمية.
                </span>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2 border-t border-[#27272A]">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#27272A] text-white font-bold hover:bg-[#3F3F46]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md"
                >
                  حفظ وتعيين الصلاحيات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
