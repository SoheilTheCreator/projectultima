'use client';
import axios from 'axios';
import React, { useState, useEffect, useRef } from 'react';

interface Customer {
  XID: string;
  fullname?: string;
  name: string;
  phone?: string;
}

interface CustomerSelectorProps {
  value: string; // selected customer XID
  onChange: (xid: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export default function CustomerSelector({
  value,
  onChange,
  placeholder = 'جستجو و انتخاب مشتری...',
  className = '',
  disabled = false,
}: CustomerSelectorProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Fetch customers on mount
  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const res = await axios.post('https://www.isoyek.com/ULT/API/CRUD/read.php', {
          tableName: 'customers',
          limit: 'all',
        });
        if (res.data.status === 'success') {
          setCustomers(res.data.data || []);
        }
      } catch (err) {
        console.error('Error fetching customers:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = customers.filter(c =>
    (c.fullname || c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search)
  );

  const selectedCustomer = customers.find(c => c.XID === value);

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <input
        type="text"
        value={search || (selectedCustomer ? (selectedCustomer.fullname || selectedCustomer.name) : '')}
        onChange={(e) => {
          setSearch(e.target.value);
          setIsOpen(true);
          if (!e.target.value) onChange('');
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full p-2 rounded-lg border border-ult-border bg-ult-bg outline-none focus:border-ult-brand text-sm disabled:opacity-50"
      />
      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1 max-h-60 overflow-y-auto rounded-lg border border-ult-border bg-ult-card shadow-xl">
          {loading ? (
            <div className="p-3 text-center text-ult-text-muted text-sm">در حال بارگذاری...</div>
          ) : filtered.length === 0 ? (
            <div className="p-3 text-center text-ult-text-muted text-sm">مشتری‌ای یافت نشد</div>
          ) : (
            filtered.map(c => (
              <button
                key={c.XID}
                type="button"
                className="w-full px-3 py-2 text-right hover:bg-ult-primary-bg transition text-sm border-b border-ult-border-light last:border-0"
                onClick={() => {
                  onChange(c.XID);
                  setSearch('');
                  setIsOpen(false);
                }}
              >
                <span className="font-medium">{c.fullname || c.name}</span>
                {c.phone && <span className="text-ult-text-muted text-xs mr-2">{c.phone}</span>}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}