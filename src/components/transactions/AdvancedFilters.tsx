import { useState, useEffect } from 'react';
import { Search, X, Filter, Calendar } from 'lucide-react';
import axios from 'axios';
import { Button } from "@/components/ui/button";

interface Category {
    id: string;
    name: string;
    icon: string;
    color: string;
}

interface BankAccount {
    id: string;
    name: string;
    type: string;
}

interface AdvancedFiltersProps {
    onFilterChange: (filters: any) => void;
    onClose: () => void;
}

export default function AdvancedFilters({ onFilterChange, onClose }: AdvancedFiltersProps) {
    const [categories, setCategories] = useState<Category[]>([]);
    const [accounts, setAccounts] = useState<BankAccount[]>([]);
    const [filters, setFilters] = useState({
        q: '',
        category_id: '',
        account_id: '',
        min_amount: '',
        max_amount: '',
        date_from: '',
        date_to: '',
        sort_by: 'date',
        order: 'DESC'
    });

    useEffect(() => {
        fetchCategories();
        fetchAccounts();
    }, []);

    const fetchCategories = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/categories`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCategories(response.data.data);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
    };

    const fetchAccounts = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/bank-accounts`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAccounts(response.data.data);
        } catch (error) {
            console.error('Failed to fetch accounts:', error);
        }
    };

    const handleChange = (field: string, value: string) => {
        const newFilters = { ...filters, [field]: value };
        setFilters(newFilters);
    };

    const handleApply = () => {
        // Remove empty filters
        const activeFilters = Object.entries(filters).reduce((acc, [key, value]) => {
            if (value !== '') {
                acc[key] = value;
            }
            return acc;
        }, {} as any);
        onFilterChange(activeFilters);
    };

    const handleReset = () => {
        const resetFilters = {
            q: '',
            category_id: '',
            account_id: '',
            min_amount: '',
            max_amount: '',
            date_from: '',
            date_to: '',
            sort_by: 'date',
            order: 'DESC'
        };
        setFilters(resetFilters);
        onFilterChange({});
    };

    return (
        <div className="bg-card rounded-lg shadow-lg p-4 sm:p-6 mb-4">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    <h3 className="text-base sm:text-lg font-semibold text-foreground">Advanced Filters</h3>
                </div>
                <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {/* Text Search */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        Search Description
                    </label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            value={filters.q}
                            onChange={(e) => handleChange('q', e.target.value)}
                            placeholder="Search transactions..."
                            className="w-full pl-10 pr-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                    </div>
                </div>

                {/* Category Filter */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        Category
                    </label>
                    <select
                        value={filters.category_id}
                        onChange={(e) => handleChange('category_id', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                        <option value="">All Categories</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.icon} {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Account Filter */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        Account
                    </label>
                    <select
                        value={filters.account_id}
                        onChange={(e) => handleChange('account_id', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                        <option value="">All Accounts</option>
                        {accounts.map((account) => (
                            <option key={account.id} value={account.id}>
                                {account.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Min Amount */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        Min Amount
                    </label>
                    <input
                        type="number"
                        value={filters.min_amount}
                        onChange={(e) => handleChange('min_amount', e.target.value)}
                        placeholder="0"
                        className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                </div>

                {/* Max Amount */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        Max Amount
                    </label>
                    <input
                        type="number"
                        value={filters.max_amount}
                        onChange={(e) => handleChange('max_amount', e.target.value)}
                        placeholder="∞"
                        className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                </div>

                {/* Date From */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        From Date
                    </label>
                    <div className="relative">
                        <input
                            type="date"
                            value={filters.date_from}
                            onChange={(e) => handleChange('date_from', e.target.value)}
                            className="w-full pl-10 pr-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                        />
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                </div>

                {/* Date To */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        To Date
                    </label>
                    <div className="relative">
                        <input
                            type="date"
                            value={filters.date_to}
                            onChange={(e) => handleChange('date_to', e.target.value)}
                            className="w-full pl-10 pr-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                        />
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                </div>

                {/* Sort By */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        Sort By
                    </label>
                    <select
                        value={filters.sort_by}
                        onChange={(e) => handleChange('sort_by', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                        <option value="date">Date</option>
                        <option value="amount">Amount</option>
                        <option value="description">Description</option>
                        <option value="created_at">Created</option>
                    </select>
                </div>

                {/* Order */}
                <div>
                    <label className="block text-xs sm:text-sm font-medium text-foreground mb-1">
                        Order
                    </label>
                    <select
                        value={filters.order}
                        onChange={(e) => handleChange('order', e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                        <option value="DESC">Newest First</option>
                        <option value="ASC">Oldest First</option>
                    </select>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 sm:gap-3 mt-4 sm:mt-6">
                <Button
                    onClick={handleApply}
                    variant="hero"
                    className="flex-1 text-sm sm:text-base font-medium"
                >
                    Apply Filters
                </Button>
                <Button
                    onClick={handleReset}
                    variant="outline"
                    className="px-6 text-sm sm:text-base font-medium"
                >
                    Reset
                </Button>
            </div>
        </div>
    );
}
