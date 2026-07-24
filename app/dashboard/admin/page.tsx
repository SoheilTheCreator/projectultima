'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiUrl } from '@/lib/config';
import { useAuth } from '../../context/AuthContext';
import { X, Plus, Edit, Trash2, Shield, Users } from 'lucide-react';

// ============================================================
// TYPES
// ============================================================
interface Admin {
  XID: number;
  client_id: number | null;
  fullname: string;
  phone: string;
  role: 'system' | 'super' | 'sub';
  is_active: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// ============================================================
// PERMISSIONS CONFIG
// ============================================================
const MODULES = [
  { id: 'products', label: 'محصولات' },
  { id: 'invoices', label: 'فاکتورها' },
  { id: 'customers', label: 'مشتریان' },
  { id: 'banking', label: 'بانکداری' },
  { id: 'reports', label: 'گزارش‌ها' },
  { id: 'admins', label: 'ادمین‌ها' },
];

const ACTIONS = [
  { id: 'create', label: 'ایجاد' },
  { id: 'read', label: 'مشاهده' },
  { id: 'update', label: 'ویرایش' },
  { id: 'delete', label: 'حذف' },
  { id: 'manage', label: 'مدیریت' },
];

// ============================================================
// CREATE ADMIN MODAL (with permissions)
// ============================================================
function CreateAdminModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formData, setFormData] = useState({
    fullname: '',
    phone: '',
    password: '',
  });
  const [permissions, setPermissions] = useState<Record<string, Record<string, boolean>>>(() => {
    const initial: Record<string, Record<string, boolean>> = {};
    MODULES.forEach((module) => {
      initial[module.id] = {};
      ACTIONS.forEach((action) => {
        initial[module.id][action.id] = action.id === 'read';
      });
    });
    return initial;
  });

  const togglePermission = (moduleId: string, actionId: string) => {
    setPermissions((prev) => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        [actionId]: !prev[moduleId][actionId],
      },
    }));
  };

  const setModuleAll = (moduleId: string, value: boolean) => {
    const newPerms = { ...permissions };
    ACTIONS.forEach((action) => {
      newPerms[moduleId][action.id] = value;
    });
    setPermissions(newPerms);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const payload = {
        ...formData,
        role: 'sub',
        client_id: user?.client_id || null,
        created_by: user?.XID || null,
      };
      const res = await axios.post(apiUrl('/admins/create_admins.php'), payload);
      if (res.data.status !== 'success') {
        setMessage({ type: 'error', text: res.data.message || 'خطا در ایجاد ادمین.' });
        setLoading(false);
        return;
      }
      const adminXid = res.data.inserted_id;

      const permPayload = {
        admin_xid: adminXid,
        permissions: MODULES.flatMap((module) =>
          ACTIONS.map((action) => ({
            module: module.id,
            action: action.id,
            is_allowed: permissions[module.id]?.[action.id] ? 1 : 0,
          }))
        ),
      };
      await axios.post(apiUrl('/admins/permissions_update_admins.php'), permPayload);

      setMessage({ type: 'success', text: 'ادمین با موفقیت ایجاد شد.' });
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1000);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-ult-card rounded-2xl border border-ult-border shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4 sticky top-0 bg-ult-card z-10 pb-3 border-b border-ult-border">
          <h3 className="text-lg font-bold text-ult-brand">ایجاد ادمین جدید</h3>
          <button onClick={onClose} className="text-ult-text-muted hover:text-ult-text-primary">
            <X className="h-6 w-6" />
          </button>
        </div>
        {message && (
          <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">نام کامل</label>
            <input
              type="text"
              value={formData.fullname}
              onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
              required
              className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              placeholder="نام کامل"
            />
          </div>
          <div>
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">شماره تلفن</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              placeholder="0912..."
            />
          </div>
          <div>
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">رمز عبور</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              placeholder="رمز عبور"
            />
          </div>

          <div className="border-t border-ult-border/50 pt-4 mt-2">
            <p className="text-sm font-bold text-ult-text-secondary mb-2">دسترسی‌ها (پیش‌فرض فقط مشاهده)</p>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="text-ult-text-muted border-b border-ult-border">
                    <th className="p-2">ماژول</th>
                    {ACTIONS.map((action) => (
                      <th key={action.id} className="p-2 text-center">{action.label}</th>
                    ))}
                    <th className="p-2 text-center">همه</th>
                  </tr>
                </thead>
                <tbody>
                  {MODULES.map((module) => {
                    const modulePerms = permissions[module.id] || {};
                    const allChecked = ACTIONS.every((action) => modulePerms[action.id]);
                    return (
                      <tr key={module.id} className="border-b border-ult-border-light">
                        <td className="p-2 font-bold">{module.label}</td>
                        {ACTIONS.map((action) => (
                          <td key={action.id} className="p-2 text-center">
                            <input
                              type="checkbox"
                              checked={modulePerms[action.id] || false}
                              onChange={() => togglePermission(module.id, action.id)}
                              className="accent-ult-brand w-4 h-4"
                            />
                          </td>
                        ))}
                        <td className="p-2 text-center">
                          <input
                            type="checkbox"
                            checked={allChecked}
                            onChange={() => setModuleAll(module.id, !allChecked)}
                            className="accent-ult-brand w-4 h-4"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-ult-border">
            <button type="submit" disabled={loading} className="flex-1 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50">
              {loading ? 'در حال ایجاد...' : 'ایجاد ادمین'}
            </button>
            <button type="button" onClick={onClose} className="px-4 py-2 bg-ult-border text-ult-text-secondary rounded-lg hover:bg-ult-border/60 transition">
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================
// EDIT ADMIN MODAL (with permissions)
// ============================================================
function EditAdminModal({ admin, onClose, onSuccess }: { admin: Admin; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formData, setFormData] = useState({
    fullname: admin.fullname,
    phone: admin.phone,
    is_active: admin.is_active,
    password: '',
  });
  const [permissions, setPermissions] = useState<Record<string, Record<string, boolean>>>({});
  const [loadingPerms, setLoadingPerms] = useState(true);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const res = await axios.post(apiUrl('/admins/permissions_read_admins.php'), {
          admin_xid: admin.XID,
        });
        const permData = res.data.data || [];
        const matrix: Record<string, Record<string, boolean>> = {};
        MODULES.forEach((module) => {
          matrix[module.id] = {};
          ACTIONS.forEach((action) => {
            const found = permData.find((p: any) => p.module === module.id && p.action === action.id);
            matrix[module.id][action.id] = found ? found.is_allowed === 1 : false;
          });
        });
        setPermissions(matrix);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingPerms(false);
      }
    };
    fetchPermissions();
  }, [admin.XID]);

  const togglePermission = (moduleId: string, actionId: string) => {
    setPermissions((prev) => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        [actionId]: !prev[moduleId][actionId],
      },
    }));
  };

  const setModuleAll = (moduleId: string, value: boolean) => {
    const newPerms = { ...permissions };
    ACTIONS.forEach((action) => {
      newPerms[moduleId][action.id] = value;
    });
    setPermissions(newPerms);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const payload = {
        xid: admin.XID,
        ...formData,
        password: formData.password || undefined,
      };
      const res = await axios.post(apiUrl('/admins/update_admins.php'), payload);
      if (res.data.status !== 'success') {
        setMessage({ type: 'error', text: res.data.message || 'خطا در ویرایش ادمین.' });
        setLoading(false);
        return;
      }

      await axios.post(apiUrl('/admins/permissions_delete_admins.php'), {
        admin_xid: admin.XID,
      });

      const permPayload = {
        admin_xid: admin.XID,
        permissions: MODULES.flatMap((module) =>
          ACTIONS.map((action) => ({
            module: module.id,
            action: action.id,
            is_allowed: permissions[module.id]?.[action.id] ? 1 : 0,
          }))
        ),
      };
      await axios.post(apiUrl('/admins/permissions_update_admins.php'), permPayload);

      setMessage({ type: 'success', text: 'ادمین با موفقیت ویرایش شد.' });
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1000);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'خطای شبکه. دوباره تلاش کنید.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-ult-card rounded-2xl border border-ult-border shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4 sticky top-0 bg-ult-card z-10 pb-3 border-b border-ult-border">
          <h3 className="text-lg font-bold text-ult-brand">ویرایش ادمین</h3>
          <button onClick={onClose} className="text-ult-text-muted hover:text-ult-text-primary">
            <X className="h-6 w-6" />
          </button>
        </div>
        {message && (
          <div className={`p-3 rounded-lg mb-4 ${message.type === 'success' ? 'bg-ult-success/10 text-ult-success' : 'bg-ult-error/10 text-ult-error'}`}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">نام کامل</label>
            <input
              type="text"
              value={formData.fullname}
              onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
              required
              className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
            />
          </div>
          <div>
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">شماره تلفن</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
            />
          </div>
          <div>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-ult-text-secondary">
              <input
                type="checkbox"
                checked={formData.is_active === 1}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked ? 1 : 0 })}
                className="accent-ult-brand w-4 h-4"
              />
              فعال
            </label>
          </div>
          <div>
            <label className="block text-ult-text-secondary text-sm font-bold mb-1">رمز عبور جدید (اختیاری)</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm"
              placeholder="برای تغییر وارد کنید"
            />
          </div>

          <div className="border-t border-ult-border/50 pt-4 mt-2">
            <p className="text-sm font-bold text-ult-text-secondary mb-2">دسترسی‌ها</p>
            {loadingPerms ? (
              <div className="text-center text-ult-text-muted">در حال بارگذاری...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="text-ult-text-muted border-b border-ult-border">
                      <th className="p-2">ماژول</th>
                      {ACTIONS.map((action) => (
                        <th key={action.id} className="p-2 text-center">{action.label}</th>
                      ))}
                      <th className="p-2 text-center">همه</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MODULES.map((module) => {
                      const modulePerms = permissions[module.id] || {};
                      const allChecked = ACTIONS.every((action) => modulePerms[action.id]);
                      return (
                        <tr key={module.id} className="border-b border-ult-border-light">
                          <td className="p-2 font-bold">{module.label}</td>
                          {ACTIONS.map((action) => (
                            <td key={action.id} className="p-2 text-center">
                              <input
                                type="checkbox"
                                checked={modulePerms[action.id] || false}
                                onChange={() => togglePermission(module.id, action.id)}
                                className="accent-ult-brand w-4 h-4"
                              />
                            </td>
                          ))}
                          <td className="p-2 text-center">
                            <input
                              type="checkbox"
                              checked={allChecked}
                              onChange={() => setModuleAll(module.id, !allChecked)}
                              className="accent-ult-brand w-4 h-4"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-ult-border">
            <button type="submit" disabled={loading} className="flex-1 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50">
              {loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
            </button>
            <button type="button" onClick={onClose} className="px-4 py-2 bg-ult-border text-ult-text-secondary rounded-lg hover:bg-ult-border/60 transition">
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================
// DELETE CONFIRMATION MODAL
// ============================================================
function DeleteConfirmationModal({
  title,
  message,
  onConfirm,
  onClose,
  loading,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-ult-card rounded-2xl border border-ult-border shadow-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-ult-error">{title}</h3>
          <button onClick={onClose} className="text-ult-text-muted hover:text-ult-text-primary">
            <X className="h-6 w-6" />
          </button>
        </div>
        <p className="text-ult-text-secondary text-sm">{message}</p>
        <div className="flex gap-3 mt-6 pt-4 border-t border-ult-border">
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2 bg-ult-error text-white font-bold rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? 'در حال حذف...' : 'حذف'}
          </button>
          <button onClick={onClose} className="flex-1 py-2 bg-ult-border text-ult-text-secondary rounded-lg hover:bg-ult-border/60 transition">
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [showEditAdmin, setShowEditAdmin] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await axios.post(apiUrl('/admins/read_admins.php'), {
        limit: 'all',
      });
      const adminData = res.data.data || [];
      setAdmins(adminData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const filteredAdmins = admins.filter((a) =>
    a.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.phone.includes(searchTerm)
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await axios.post(apiUrl('/admins/delete_admins.php'), { xid: deleteTarget });
      if (res.data.status === 'success') {
        fetchAdmins();
        setShowDeleteModal(false);
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const openDeleteModal = (xid: number) => {
    setDeleteTarget(xid);
    setShowDeleteModal(true);
  };

  const roleBadgeColor = (role: string) => {
    switch (role) {
      case 'system': return 'bg-ult-error/20 text-ult-error';
      case 'super': return 'bg-ult-brand/20 text-ult-brand';
      case 'sub': return 'bg-ult-text-muted/20 text-ult-text-muted';
      default: return 'bg-ult-border text-ult-text-muted';
    }
  };

  const roleLabel = (role: string) => {
    switch (role) {
      case 'system': return 'سیستم';
      case 'super': return 'مدیر اصلی';
      case 'sub': return 'کارمند';
      default: return role;
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-ult-bg p-4 sm:p-6 text-ult-text-primary">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-ult-brand">مدیریت ادمین‌ها</h1>
            <p className="text-sm text-ult-text-muted mt-1">مدیریت کاربران سیستم و دسترسی‌ها</p>
          </div>
          <button
            onClick={() => setShowCreateAdmin(true)}
            className="px-4 py-2 bg-ult-brand text-ult-text-primary font-bold rounded-lg hover:opacity-90 transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> ادمین جدید
          </button>
        </div>

        <div className="mb-4">
          <input
            placeholder="جستجو در ادمین‌ها بر اساس نام یا تلفن..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 rounded-xl border border-ult-border bg-ult-card shadow-sm outline-none focus:border-ult-brand transition-colors"
          />
        </div>

        <div className="rounded-2xl border border-ult-border bg-ult-card shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead className="bg-ult-header text-ult-text-secondary border-b border-ult-border font-black">
                <tr>
                  <th className="p-3 sm:p-4 text-right">نام</th>
                  <th className="p-3 sm:p-4 text-right hidden sm:table-cell">تلفن</th>
                  <th className="p-3 sm:p-4 text-right">نقش</th>
                  <th className="p-3 sm:p-4 text-right hidden md:table-cell">وضعیت</th>
                  <th className="p-3 sm:p-4 text-right">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ult-border-light">
                {loading ? (
                  <tr><td colSpan={5} className="p-8 text-center text-ult-text-muted">در حال بارگذاری...</td></tr>
                ) : filteredAdmins.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-ult-text-muted">هیچ ادمینی یافت نشد.</td></tr>
                ) : (
                  filteredAdmins.map((admin) => (
                    <tr key={admin.XID} className="hover:bg-ult-header/40 transition-colors">
                      <td className="p-3 sm:p-4 font-medium">{admin.fullname}</td>
                      <td className="p-3 sm:p-4 hidden sm:table-cell font-mono">{admin.phone}</td>
                      <td className="p-3 sm:p-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${roleBadgeColor(admin.role)}`}>
                          {roleLabel(admin.role)}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4 hidden md:table-cell">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${admin.is_active ? 'bg-ult-success/20 text-ult-success' : 'bg-ult-error/20 text-ult-error'}`}>
                          {admin.is_active ? 'فعال' : 'غیرفعال'}
                        </span>
                      </td>
                      <td className="p-3 sm:p-4">
                        <div className="flex gap-1.5 flex-wrap">
                          <button
                            onClick={() => { setSelectedAdmin(admin); setShowEditAdmin(true); }}
                            className="p-1.5 text-ult-brand hover:bg-ult-brand/10 rounded-lg transition"
                            title="ویرایش"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => { setSelectedAdmin(admin); setShowEditAdmin(true); }}
                            className="p-1.5 text-ult-brand/70 hover:bg-ult-brand/10 rounded-lg transition"
                            title="دسترسی‌ها"
                          >
                            <Shield className="w-4 h-4" />
                          </button>
                          {admin.role !== 'system' && (
                            <button
                              onClick={() => openDeleteModal(admin.XID)}
                              className="p-1.5 text-ult-error hover:bg-ult-error/10 rounded-lg transition"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showCreateAdmin && <CreateAdminModal onClose={() => setShowCreateAdmin(false)} onSuccess={fetchAdmins} />}
        {showEditAdmin && selectedAdmin && (
          <EditAdminModal admin={selectedAdmin} onClose={() => { setShowEditAdmin(false); setSelectedAdmin(null); }} onSuccess={fetchAdmins} />
        )}
        {showDeleteModal && deleteTarget && (
          <DeleteConfirmationModal
            title="حذف ادمین"
            message="آیا از حذف این ادمین مطمئن هستید؟ این عملیات غیرقابل بازگشت است."
            onConfirm={handleDelete}
            onClose={() => { setShowDeleteModal(false); setDeleteTarget(null); }}
            loading={deleteLoading}
          />
        )}
      </div>
    </div>
  );
}