import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Mail, CreditCard, Users, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface NotificationPreferences {
    email_verified: boolean;
    budget_alerts: boolean;
    weekly_summary: boolean;
    monthly_recap: boolean;
    group_updates: boolean;
    marketing_emails: boolean;
    payment_receipts: boolean;
}

export default function Settings() {
    const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchPreferences();
    }, []);

    const fetchPreferences = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            if (!token) {
                navigate('/login');
                return;
            }

            const response = await axios.get(`${API_URL}/notifications/preferences`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setPreferences(response.data.preferences);
        } catch (error: any) {
            console.error('Error fetching preferences:', error);
            toast.error('Failed to load notification preferences');
        } finally {
            setLoading(false);
        }
    };

    const updatePreference = async (key: keyof NotificationPreferences, value: boolean) => {
        if (!preferences) return;

        const newPreferences = { ...preferences, [key]: value };
        setPreferences(newPreferences);

        setSaving(true);
        try {
            const token = localStorage.getItem('accessToken');
            await axios.put(
                `${API_URL}/notifications/preferences`,
                { [key]: value },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            toast.success('Preferences updated successfully');
        } catch (error: any) {
            console.error('Error updating preferences:', error);
            toast.error('Failed to update preferences');
            // Revert on error
            setPreferences(preferences);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p>Loading settings...</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-muted-foreground mt-2">
                    Manage your notification preferences and account settings
                </p>
            </div>

            {/* Email Verification Status */}
            {preferences && !preferences.email_verified && (
                <Card className="mb-6 border-yellow-200 bg-yellow-50 dark:bg-yellow-950 dark:border-yellow-800">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-yellow-900 dark:text-yellow-100">
                            <Mail className="h-5 w-5" />
                            Email Not Verified
                        </CardTitle>
                        <CardDescription className="text-yellow-800 dark:text-yellow-200">
                            Please check your inbox and verify your email address to enable all notifications
                        </CardDescription>
                    </CardHeader>
                </Card>
            )}

            {/* Notification Preferences */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        Email Notifications
                    </CardTitle>
                    <CardDescription>
                        Choose which emails you want to receive from us
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Budget Alerts */}
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="budget-alerts" className="text-base font-medium">
                                Budget Alerts
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Get notified when you reach 80% and 100% of your budget limits
                            </p>
                        </div>
                        <Switch
                            id="budget-alerts"
                            checked={preferences?.budget_alerts || false}
                            onCheckedChange={(checked) => updatePreference('budget_alerts', checked)}
                            disabled={saving || !preferences?.email_verified}
                        />
                    </div>

                    <Separator />

                    {/* Weekly Summary */}
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="weekly-summary" className="text-base font-medium flex items-center gap-2">
                                <TrendingUp className="h-4 w-4" />
                                Weekly Summary
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Receive a weekly report of your spending and financial insights
                            </p>
                        </div>
                        <Switch
                            id="weekly-summary"
                            checked={preferences?.weekly_summary || false}
                            onCheckedChange={(checked) => updatePreference('weekly_summary', checked)}
                            disabled={saving || !preferences?.email_verified}
                        />
                    </div>

                    <Separator />

                    {/* Monthly Recap */}
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="monthly-recap" className="text-base font-medium">
                                Monthly Recap
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Get a comprehensive monthly financial report
                            </p>
                        </div>
                        <Switch
                            id="monthly-recap"
                            checked={preferences?.monthly_recap || false}
                            onCheckedChange={(checked) => updatePreference('monthly_recap', checked)}
                            disabled={saving || !preferences?.email_verified}
                        />
                    </div>

                    <Separator />

                    {/* Group Updates */}
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="group-updates" className="text-base font-medium flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                Group Updates
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Notifications about group expenses and settlements
                            </p>
                        </div>
                        <Switch
                            id="group-updates"
                            checked={preferences?.group_updates || false}
                            onCheckedChange={(checked) => updatePreference('group_updates', checked)}
                            disabled={saving || !preferences?.email_verified}
                        />
                    </div>

                    <Separator />

                    {/* Payment Receipts */}
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="payment-receipts" className="text-base font-medium flex items-center gap-2">
                                <CreditCard className="h-4 w-4" />
                                Payment Receipts
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Receive receipts for subscription payments
                            </p>
                        </div>
                        <Switch
                            id="payment-receipts"
                            checked={preferences?.payment_receipts || false}
                            onCheckedChange={(checked) => updatePreference('payment_receipts', checked)}
                            disabled={saving || !preferences?.email_verified}
                        />
                    </div>

                    <Separator />

                    {/* Marketing Emails */}
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="marketing-emails" className="text-base font-medium">
                                Marketing & Updates
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Product updates, tips, and promotional offers
                            </p>
                        </div>
                        <Switch
                            id="marketing-emails"
                            checked={preferences?.marketing_emails || false}
                            onCheckedChange={(checked) => updatePreference('marketing_emails', checked)}
                            disabled={saving}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
