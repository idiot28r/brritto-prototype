import { useEffect, useState } from 'react';
import { supabase } from '../store/supabase';

export interface GlobalSettings {
  font_bn: string;
  font_en: string;
}

const DEFAULTS: GlobalSettings = {
  font_bn: "'Kalpurush', sans-serif",
  font_en: "'Times New Roman', Times, serif"
};

function applyFontVars(s: GlobalSettings) {
  if (s.font_bn) document.documentElement.style.setProperty('--font-bn', s.font_bn);
  if (s.font_en) document.documentElement.style.setProperty('--font-en', s.font_en);
}

export function useGlobalSettings(): GlobalSettings {
  const [settings, setSettings] = useState<GlobalSettings>(DEFAULTS);

  useEffect(() => {
    let active = true;
    const fetchSettings = async () => {
      const { data, error } = await supabase.from('settings').select('*').single();
      if (active && data && !error) {
        const next: GlobalSettings = {
          font_bn: data.font_bn || DEFAULTS.font_bn,
          font_en: data.font_en || DEFAULTS.font_en
        };
        setSettings(next);
        applyFontVars(next);
      } else {
        applyFontVars(DEFAULTS);
      }
    };
    fetchSettings();

    const channel = supabase
      .channel('public:settings')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'settings' }, (payload) => {
        const next: GlobalSettings = {
          font_bn: payload.new.font_bn || DEFAULTS.font_bn,
          font_en: payload.new.font_en || DEFAULTS.font_en
        };
        setSettings(next);
        applyFontVars(next);
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return settings;
}
