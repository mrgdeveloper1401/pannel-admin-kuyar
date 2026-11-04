// app/components/dashboard/users/GroupNotificationModal.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2, X, Search, CheckCircle2 } from "lucide-react";
import { sendGroupNotificationAction } from "@/app/actions/user.action";
import { baseurl } from "@/app/utils/config";

interface UserType {
  id: number;
  phone: string;
  first_name: string | null;
  last_name: string | null;
}

interface Props {
  token: string;
}

export default function GroupNotificationModal({ token }: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // استیت‌های جستجو و انتخاب کاربران
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<UserType[]>([]);

  // استیت‌های متن اعلان
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // جستجوی کاربران
  useEffect(() => {
    const delay = setTimeout(async () => {
      if (search.length < 3) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const res = await fetch(
          `${baseurl}/admin/auth/user_list?phone=${search}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 500);
    return () => clearTimeout(delay);
  }, [search, token]);

  const handleSelectUser = (user: UserType) => {
    if (!selectedUsers.find((u) => u.id === user.id)) {
      setSelectedUsers((prev) => [...prev, user]);
    }
    setSearch("");
    setSearchResults([]);
  };

  const handleRemoveUser = (userId: number) => {
    setSelectedUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedUsers.length === 0) {
      setError("لطفاً حداقل یک کاربر را انتخاب کنید.");
      return;
    }
    if (!title.trim() || !content.trim()) {
      setError("عنوان و متن اعلان الزامی است.");
      return;
    }

    setIsLoading(true);

    const result = await sendGroupNotificationAction({
      user_ids: selectedUsers.map((u) => u.id),
      title,
      content,
    });

    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    } else {
      setSuccess(true);
      setTimeout(() => {
        setIsOpen(false);
        setSuccess(false);
        setSelectedUsers([]);
        setTitle("");
        setContent("");
        router.refresh();
      }, 2000);
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 rounded-xl border border-brand-500/30 bg-brand-500/10 px-5 py-2.5 text-sm font-bold text-brand-500 transition hover:bg-brand-500/20"
      >
        <Bell className="h-4 w-4" />
        ارسال اعلان گروهی
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border-subtle bg-bg-secondary p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 left-4 text-fg-muted hover:text-fg-primary"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="text-lg font-bold text-fg-primary mb-6 flex items-center gap-2">
          <Bell className="h-5 w-5 text-brand-500" /> ارسال اعلان گروهی
        </h3>

        {error && (
          <div className="mb-4 text-xs text-rose-500 bg-rose-500/10 p-2 rounded">
            {error}
          </div>
        )}

        {success ? (
          <div className="flex flex-col items-center justify-center py-10 text-emerald-500">
            <CheckCircle2 className="h-12 w-12 mb-4" />
            <p className="font-bold">اعلان با موفقیت ارسال شد!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* جستجو و انتخاب کاربران */}
            <div>
              <label className="mb-2 block text-sm font-medium text-fg-secondary">
                انتخاب کاربران
              </label>
              <div className="relative">
                <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجو با شماره موبایل (حداقل ۳ رقم)..."
                  className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 pr-9 pl-3 text-sm text-fg-primary outline-none focus:border-brand-500"
                />
                {isSearching && (
                  <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-500" />
                )}

                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 max-h-40 overflow-y-auto rounded-lg border border-border-subtle bg-bg-secondary shadow-lg z-20">
                    {searchResults.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => handleSelectUser(user)}
                        className="w-full p-3 text-right text-sm hover:bg-bg-primary border-b border-border-subtle last:border-0"
                      >
                        {user.first_name || user.last_name
                          ? `${user.first_name} ${user.last_name}`
                          : "بدون نام"}{" "}
                        - {user.phone}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* نمایش کاربران انتخاب شده */}
              {selectedUsers.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {selectedUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-1 rounded-lg bg-brand-500/10 px-2 py-1 text-xs text-brand-500"
                    >
                      <span>
                        {user.first_name || user.last_name || "بدون نام"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveUser(user.id)}
                        className="hover:text-rose-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-fg-secondary">
                عنوان اعلان
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="مثلاً اطلاعیه مهم"
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-fg-secondary">
                متن اعلان
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={4}
                placeholder="متن پیام خود را بنویسید..."
                className="w-full rounded-xl border border-border-subtle bg-bg-primary py-2 px-3 text-sm text-fg-primary outline-none focus:border-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-brand-500 py-2.5 font-bold text-white transition hover:bg-brand-600 disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "ارسال به کاربران"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
