export type ThemeMode = 'light' | 'dark' | 'system';

export const applyTheme = (mode: ThemeMode) => {
    const root = document.documentElement;
    
    if (mode === 'dark') {
        root.classList.add('dark');
    } else if (mode === 'light') {
        root.classList.remove('dark');
    } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }
};

export const initTheme = () => {
    const savedTheme = (localStorage.getItem('theme') as ThemeMode) || 'system';
    applyTheme(savedTheme);
};
