// app/components/dashboard/buildings/MembershipForm.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { api, baseurl } from "@/app/utils/config";

interface Props {
  token: string;
  buildingId: string;
  unitId: string;
  mode: "create" | "edit";
  initialData?: any; // در صورت نیاز به ویرایش
}

interface UserType {
  id: number;
  phone: string;
  first_name: string;
  last_name: string;
}

export default function MembershipForm({
  token,
  buildingId,
  unitId,
  mode,
  initialData,
}: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [userSearch, setUserSearch] = useState("");
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);

  const [formData, setFormData] = useState({
    role: initialData?.role || "TENANT",
    status: initialData?.status || "APPROVED",
  });

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (userSearch.length < 3) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const res = await fetch(
          `${baseurl}/admin/auth/user_list?phone=${userSearch}`,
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
    return () => clearTimeout(delayDebounceFn);
  }, [userSearch, token]);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!selectedUser && mode === "create")
      return setError("لطفاً کاربر را انتخاب کنید.");
    setIsLoading(true);
    try {
      const payload = {
        user_id: selectedUser?.id || initialData?.user_id,
        role: formData.role,
        status: formData.status,
      };

      const url = `/admin/building/building/${buildingId}/building_unit/${unitId}/building_membership/`;

      const res =
        mode === "create"
          ? await api.post(url, payload, {
              headers: { Authorization: `Bearer ${token}` },
            })
          : await api.patch(`${url}${initialData.id}/`, payload, {
              headers: { Authorization: `Bearer ${token}` },
            });

      if (res.status === 201 || res.status === 200) {
        router.push(`/dashboard/buildings/${buildingId}/units/${unitId}`);
        router.refresh();
      }
    } catch (err: any) {
      setError(
        err.response?.data
          ? Object.values(err.response.data).flat().join(", ")
          : "خطا در ثبت",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <Link
        href={`/dashboard/buildings/${buildingId}/units/${unitId}`}
        className="inline-flex items-center gap-2 text-sm text-fg-secondary hover:text-brand-500"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به واحد
      </Link>
      <div className="rounded-2xl border border-border-subtle bg-bg-secondary p-6">
        <h1 className="text-xl font-black text-fg-primary mb-6">
          افزودن ساکن به واحد
        </h1>
        {error && <div className="mb-4 text-rose-500 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === "create" && (
            <div className="rounded-xl border border-border-subtle p-4 bg-bg-primary/50">
              <label className="mb-2 block text-sm font-medium">
                انتخاب کاربر
              </label>
              {selectedUser ? (
                <div className="flex items-center justify-between bg-emerald-500/10 p-3 rounded-lg">
                  <span className="text-emerald-500 font-bold">
                    {selectedUser.first_name} ({selectedUser.phone})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="text-xs text-rose-500"
                  >
                    تغییر
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="جستجوی شماره موبایل..."
                    dir="ltr"
                    className="w-full rounded-lg border border-border-subtle bg-bg-secondary py-2 pr-9 pl-3 text-sm text-left outline-none focus:border-brand-500"
                  />
                  {searchResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 max-h-40 overflow-y-auto rounded-lg border border-border-subtle bg-bg-secondary shadow-lg z-20">
                      {searchResults.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setSelectedUser(u);
                            setSearchResults([]);
                          }}
                          className="w-full p-3 text-right text-sm hover:bg-bg-primary border-b last:border-0"
                        >
                          {u.first_name} - {u.phone}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium">نقش</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full rounded-xl border border-border-subtle bg-bg-primary py-3 px-4 text-sm outline-none focus:border-brand-500"
            >
              <option value="OWNER">مالک</option>
              <option value="TENANT">مستاجر</option>
              <option value="MANAGER">مدیر</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-brand-500 py-3 font-bold text-white hover:bg-brand-600 disabled:opacity-70"
          >
            {isLoading ? "در حال ثبت..." : "ثبت ساکن"}
          </button>
        </form>
      </div>
    </div>
  );
}
