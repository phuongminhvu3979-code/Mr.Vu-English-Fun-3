import React from 'react';
import type { VocabItem } from '../types/curriculum';

interface VocabIllustrationProps {
  item: VocabItem;
  className?: string;
  hideCaption?: boolean;
}

const TONE_PALETTE: Record<
  VocabItem['accentTone'],
  { bg: string; bgSoft: string; primary: string; secondary: string; ink: string }
> = {
  sky: { bg: '#E0F2FE', bgSoft: '#F0F9FF', primary: '#0284C7', secondary: '#38BDF8', ink: '#0C4A6E' },
  emerald: { bg: '#D1FAE5', bgSoft: '#ECFDF5', primary: '#059669', secondary: '#34D399', ink: '#064E3B' },
  amber: { bg: '#FEF3C7', bgSoft: '#FFFBEB', primary: '#D97706', secondary: '#FBBF24', ink: '#78350F' },
  rose: { bg: '#FFE4E6', bgSoft: '#FFF1F2', primary: '#E11D48', secondary: '#FB7185', ink: '#881337' },
  indigo: { bg: '#E0E7FF', bgSoft: '#EEF2FF', primary: '#4F46E5', secondary: '#818CF8', ink: '#312E81' },
  teal: { bg: '#CCFBF1', bgSoft: '#F0FDFA', primary: '#0D9488', secondary: '#2DD4BF', ink: '#134E4A' },
};

function renderSceneArtwork(visualKey: string, p: { primary: string; secondary: string; ink: string }) {
  switch (visualKey) {
    // UNIT 1
    case 'pottery':
      return (
        <g>
          <ellipse cx="140" cy="146" rx="58" ry="12" fill={p.secondary} opacity="0.5" />
          <rect x="115" y="136" width="50" height="10" rx="4" fill={p.ink} />
          <path d="M122 136 C105 112 108 88 124 72 L120 54 L160 54 L156 72 C172 88 175 112 158 136 Z" fill={p.primary} />
          <path d="M114 98 Q140 106 166 98" stroke="#FFFBEB" strokeWidth="3.5" fill="none" />
          <path d="M118 114 Q140 120 162 114" stroke="#FDE68A" strokeWidth="2.5" fill="none" />
          <path d="M90 102 Q105 94 114 104" stroke={p.ink} strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M190 102 Q175 94 166 104" stroke={p.ink} strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'helper':
      return (
        <g>
          <circle cx="140" cy="70" r="22" fill={p.primary} />
          <path d="M104 142 C104 112 176 112 176 142 Z" fill={p.primary} />
          <circle cx="88" cy="84" r="16" fill={p.secondary} />
          <path d="M62 142 C62 120 114 120 114 142 Z" fill={p.secondary} />
          <circle cx="192" cy="84" r="16" fill={p.secondary} />
          <path d="M166 142 C166 120 218 120 218 142 Z" fill={p.secondary} />
          <path d="M132 120 h16 M140 112 v16" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'village':
    case 'communal':
    case 'pagoda':
      return (
        <g>
          <rect x="44" y="138" width="192" height="14" rx="7" fill={p.secondary} opacity="0.45" />
          <path d="M62 94 Q140 50 218 94 L204 98 Q140 66 76 98 Z" fill={p.primary} />
          <path d="M84 72 Q140 42 196 72 L184 76 Q140 54 96 76 Z" fill={p.ink} />
          <rect x="92" y="96" width="96" height="44" rx="4" fill="#FFFBEB" stroke={p.ink} strokeWidth="3" />
          <rect x="128" y="110" width="24" height="30" rx="3" fill={p.primary} />
          <rect x="102" y="108" width="16" height="16" rx="2" fill={p.secondary} />
          <rect x="162" y="108" width="16" height="16" rx="2" fill={p.secondary} />
        </g>
      );
    case 'delivery':
      return (
        <g>
          <rect x="64" y="72" width="92" height="62" rx="8" fill={p.primary} />
          <path d="M156 88 H194 L212 110 V134 H156 Z" fill={p.secondary} />
          <rect x="166" y="95" width="28" height="16" rx="3" fill="#FFFFFF" />
          <circle cx="96" cy="138" r="14" fill={p.ink} />
          <circle cx="96" cy="138" r="6" fill="#FFFFFF" />
          <circle cx="186" cy="138" r="14" fill={p.ink} />
          <circle cx="186" cy="138" r="6" fill="#FFFFFF" />
          <rect x="92" y="88" width="36" height="30" rx="4" fill="#FEF3C7" />
          <path d="M110 88 v30 M92 103 h36" stroke="#D97706" strokeWidth="3" />
        </g>
      );
    case 'electrician':
      return (
        <g>
          <circle cx="140" cy="80" r="34" fill="#FEF08A" stroke={p.primary} strokeWidth="4" />
          <path d="M144 58 L124 84 H140 L134 104 L158 76 H142 Z" fill={p.primary} />
          <rect x="124" y="114" width="32" height="16" rx="4" fill={p.ink} />
          <path d="M128 134 H152" stroke={p.ink} strokeWidth="4" strokeLinecap="round" />
          <path d="M84 80 H96 M184 80 H196 M102 44 L110 52 M178 44 L170 52" stroke={p.primary} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'firefighter':
      return (
        <g>
          <path d="M116 138 C88 122 92 84 118 68 C114 86 124 90 128 74 C144 54 166 74 164 104 C172 96 178 104 172 120 C166 134 152 142 138 142 Z" fill={p.primary} />
          <path d="M126 138 C114 128 118 108 134 98 C134 110 144 108 146 122 C148 132 140 140 126 138 Z" fill="#FBBF24" />
          <path d="M56 106 Q86 84 116 96" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" strokeDasharray="8 6" fill="none" />
          <rect x="44" y="102" width="22" height="12" rx="4" fill={p.ink} />
        </g>
      );
    case 'garbage':
      return (
        <g>
          <rect x="96" y="66" width="88" height="80" rx="8" fill={p.primary} />
          <rect x="86" y="54" width="108" height="14" rx="5" fill={p.ink} />
          <rect x="124" y="44" width="32" height="10" rx="4" fill={p.ink} />
          <path d="M128 96 L140 80 L152 96 M152 114 L140 126 L128 114" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="140" cy="105" r="20" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="16 8" fill="none" />
        </g>
      );
    case 'handicraft':
      return (
        <g>
          <polygon points="140,42 74,126 206,126" fill="#FDE68A" stroke={p.primary} strokeWidth="4" strokeLinejoin="round" />
          <line x1="140" y1="42" x2="108" y2="126" stroke={p.primary} strokeWidth="2" opacity="0.6" />
          <line x1="140" y1="42" x2="140" y2="126" stroke={p.primary} strokeWidth="2" opacity="0.6" />
          <line x1="140" y1="42" x2="172" y2="126" stroke={p.primary} strokeWidth="2" opacity="0.6" />
          <path d="M90 105 Q140 116 190 105" stroke={p.ink} strokeWidth="3" fill="none" />
          <path d="M108 82 Q140 90 172 82" stroke={p.primary} strokeWidth="2.5" fill="none" />
        </g>
      );
    case 'food':
    case 'healthy-plate':
    case 'takeaway':
      return (
        <g>
          <circle cx="140" cy="100" r="52" fill="#FFFFFF" stroke={p.primary} strokeWidth="5" />
          <circle cx="140" cy="100" r="38" fill={p.secondary} opacity="0.25" />
          <circle cx="124" cy="92" r="14" fill="#10B981" />
          <circle cx="156" cy="92" r="14" fill="#F59E0B" />
          <circle cx="140" cy="116" r="14" fill="#EF4444" />
          <path d="M72 64 V136 M208 64 V136 M202 64 V86 M214 64 V86" stroke={p.ink} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'shield':
    case 'heritage':
      return (
        <g>
          <path d="M140 40 L194 60 V102 C194 130 168 148 140 158 C112 148 86 130 86 102 V60 Z" fill={p.primary} />
          <path d="M140 54 L180 68 V100 C180 122 162 136 140 144 C118 136 100 122 100 100 V68 Z" fill="#FFFFFF" opacity="0.2" />
          <path d="M122 100 L135 113 L162 84" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    // UNIT 2 - CITY LIFE
    case 'skytrain':
    case 'metro':
    case 'train-map':
      return (
        <g>
          <rect x="34" y="122" width="212" height="10" rx="3" fill={p.ink} />
          <rect x="64" y="132" width="12" height="24" fill={p.ink} opacity="0.7" />
          <rect x="204" y="132" width="12" height="24" fill={p.ink} opacity="0.7" />
          <rect x="58" y="72" width="164" height="46" rx="16" fill={p.primary} />
          <rect x="74" y="84" width="32" height="18" rx="4" fill="#E0F2FE" />
          <rect x="114" y="84" width="32" height="18" rx="4" fill="#E0F2FE" />
          <rect x="154" y="84" width="48" height="18" rx="6" fill="#BAE6FD" />
          <rect x="58" y="108" width="164" height="5" fill="#FBBF24" />
        </g>
      );
    case 'traffic':
      return (
        <g>
          <rect x="44" y="132" width="192" height="14" rx="4" fill={p.ink} opacity="0.25" />
          <rect x="50" y="96" width="64" height="30" rx="8" fill={p.primary} />
          <rect x="62" y="82" width="38" height="18" rx="6" fill={p.secondary} />
          <circle cx="66" cy="128" r="8" fill={p.ink} />
          <circle cx="98" cy="128" r="8" fill={p.ink} />
          <rect x="128" y="96" width="64" height="30" rx="8" fill="#F59E0B" />
          <rect x="140" y="82" width="38" height="18" rx="6" fill="#FDE68A" />
          <circle cx="144" cy="128" r="8" fill={p.ink} />
          <circle cx="176" cy="128" r="8" fill={p.ink} />
          <rect x="206" y="54" width="24" height="54" rx="6" fill={p.ink} />
          <circle cx="218" cy="68" r="6" fill="#EF4444" />
          <circle cx="218" cy="82" r="6" fill="#FBBF24" opacity="0.4" />
          <circle cx="218" cy="96" r="6" fill="#10B981" opacity="0.4" />
        </g>
      );
    case 'skyscrapers':
    case 'city-street':
    case 'downtown':
      return (
        <g>
          <rect x="56" y="76" width="42" height="72" rx="4" fill={p.secondary} />
          <rect x="106" y="46" width="54" height="102" rx="4" fill={p.primary} />
          <rect x="168" y="64" width="48" height="84" rx="4" fill={p.ink} />
          {[0, 1, 2, 3].map((row) => (
            <g key={row}>
              <rect x="116" y={58 + row * 18} width="12" height="10" rx="2" fill="#FFFFFF" opacity="0.85" />
              <rect x="138" y={58 + row * 18} width="12" height="10" rx="2" fill="#FFFFFF" opacity="0.85" />
            </g>
          ))}
          {[0, 1, 2].map((row) => (
            <rect key={row} x="180" y={76 + row * 18} width="24" height="10" rx="2" fill="#FEF08A" opacity="0.85" />
          ))}
        </g>
      );
    case 'park':
    case 'liveable':
      return (
        <g>
          <ellipse cx="140" cy="144" rx="92" ry="12" fill={p.secondary} opacity="0.45" />
          <rect x="86" y="102" width="10" height="40" fill="#92400E" />
          <circle cx="91" cy="84" r="26" fill={p.primary} />
          <rect x="184" y="108" width="10" height="34" fill="#92400E" />
          <circle cx="189" cy="92" r="22" fill={p.secondary} />
          <rect x="116" y="122" width="48" height="8" rx="3" fill={p.ink} />
          <rect x="122" y="130" width="6" height="12" fill={p.ink} />
          <rect x="152" y="130" width="6" height="12" fill={p.ink} />
          <circle cx="212" cy="54" r="14" fill="#FBBF24" />
        </g>
      );
    case 'construction':
      return (
        <g>
          <rect x="74" y="48" width="14" height="98" fill={p.primary} />
          <rect x="74" y="54" width="120" height="12" rx="3" fill={p.primary} />
          <line x1="176" y1="66" x2="176" y2="102" stroke={p.ink} strokeWidth="3" />
          <rect x="158" y="102" width="36" height="24" rx="4" fill={p.secondary} stroke={p.ink} strokeWidth="3" />
          <polygon points="108,146 122,112 136,146" fill="#F97316" />
          <rect x="113" y="130" width="18" height="6" fill="#FFFFFF" />
        </g>
      );
    case 'smog':
      return (
        <g>
          <circle cx="106" cy="96" r="26" fill="#94A3B8" opacity="0.65" />
          <circle cx="142" cy="84" r="32" fill="#64748B" opacity="0.7" />
          <circle cx="176" cy="100" r="24" fill="#94A3B8" opacity="0.65" />
          <ellipse cx="140" cy="126" rx="30" ry="14" fill="#FFFFFF" stroke={p.primary} strokeWidth="3.5" />
          <circle cx="140" cy="126" r="8" fill={p.primary} />
        </g>
      );

    // UNIT 3 - HEALTHY LIVING
    case 'counsellor':
    case 'discussion':
      return (
        <g>
          <rect x="62" y="54" width="84" height="52" rx="14" fill={p.primary} />
          <polygon points="84,106 76,124 102,106" fill={p.primary} />
          <rect x="134" y="84" width="84" height="50" rx="14" fill={p.secondary} />
          <polygon points="194,134 204,150 178,134" fill={p.secondary} />
          <path d="M84 74 h40 M84 86 h26" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <path d="M154 104 h42 M154 116 h28" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'calendar':
      return (
        <g>
          <rect x="82" y="52" width="116" height="96" rx="12" fill="#FFFFFF" stroke={p.ink} strokeWidth="4" />
          <rect x="82" y="52" width="116" height="28" rx="10" fill={p.primary} />
          <circle cx="140" cy="112" r="20" fill="none" stroke={p.primary} strokeWidth="4" />
          <path d="M140 100 V112 L150 116" stroke={p.ink} strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'checklist':
      return (
        <g>
          <rect x="86" y="42" width="108" height="114" rx="12" fill="#FFFFFF" stroke={p.ink} strokeWidth="3.5" />
          <polygon points="116,74 120,82 128,83 122,89 124,97 116,93 108,97 110,89 104,83 112,82" fill="#F59E0B" />
          <line x1="138" y1="84" x2="174" y2="84" stroke={p.ink} strokeWidth="5" strokeLinecap="round" />
          <circle cx="116" cy="112" r="6" fill={p.secondary} />
          <line x1="138" y1="112" x2="170" y2="112" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="116" cy="134" r="6" fill={p.secondary} />
          <line x1="138" y1="134" x2="164" y2="134" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'stress':
      return (
        <g>
          <circle cx="140" cy="108" r="36" fill="#FFFFFF" stroke={p.primary} strokeWidth="4" />
          <path d="M126 100 Q130 94 134 100 M146 100 Q150 94 154 100" stroke={p.ink} strokeWidth="3.5" fill="none" />
          <path d="M126 122 Q140 112 154 122" stroke={p.primary} strokeWidth="3.5" fill="none" />
          <path d="M100 62 L114 74 L106 80 L118 90 M180 62 L166 74 L174 80 L162 90" stroke={p.primary} strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'exercise':
      return (
        <g>
          <circle cx="150" cy="58" r="14" fill={p.primary} />
          <path d="M144 74 L128 106 L154 114 L168 144 M128 106 L104 136 M136 84 L112 78 M146 84 L174 96" stroke={p.ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M62 146 H218" stroke={p.secondary} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'mind':
    case 'sunshine':
      return (
        <g>
          <circle cx="140" cy="98" r="34" fill="#FBBF24" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="140"
              y1="98"
              x2={140 + Math.cos((deg * Math.PI) / 180) * 54}
              y2={98 + Math.sin((deg * Math.PI) / 180) * 54}
              stroke="#F59E0B"
              strokeWidth="5"
              strokeLinecap="round"
            />
          ))}
          <circle cx="140" cy="98" r="24" fill="#FEF08A" />
        </g>
      );
    case 'distraction':
    case 'dependent':
      return (
        <g>
          <rect x="108" y="44" width="64" height="108" rx="12" fill={p.ink} />
          <rect x="115" y="54" width="50" height="84" rx="6" fill="#FFFFFF" />
          <circle cx="176" cy="54" r="14" fill="#EF4444" />
          <text x="176" y="59" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">!</text>
          <rect x="122" y="68" width="36" height="10" rx="4" fill={p.secondary} />
          <rect x="122" y="86" width="36" height="10" rx="4" fill={p.primary} opacity="0.6" />
          <rect x="122" y="104" width="24" height="10" rx="4" fill={p.secondary} />
        </g>
      );
    case 'trophy':
      return (
        <g>
          <path d="M104 54 H176 V84 C176 106 160 120 140 120 C120 120 104 106 104 84 Z" fill="#F59E0B" />
          <path d="M104 64 H88 C88 86 98 94 106 94 M176 64 H192 C192 86 182 94 174 94" stroke="#D97706" strokeWidth="6" fill="none" />
          <rect x="132" y="120" width="16" height="18" fill="#D97706" />
          <rect x="110" y="138" width="60" height="12" rx="4" fill={p.ink} />
        </g>
      );

    // UNIT 4 - PAST & HERITAGE
    case 'monument':
    case 'complex':
    case 'ruins':
      return (
        <g>
          <rect x="64" y="138" width="152" height="12" rx="4" fill={p.ink} />
          <rect x="80" y="126" width="120" height="12" rx="3" fill={p.primary} />
          <polygon points="140,38 122,126 158,126" fill={p.secondary} />
          <rect x="90" y="84" width="14" height="42" fill={p.primary} opacity="0.8" />
          <rect x="176" y="84" width="14" height="42" fill={p.primary} opacity="0.8" />
        </g>
      );
    case 'castle':
      return (
        <g>
          <rect x="76" y="74" width="128" height="72" fill={p.primary} />
          <rect x="64" y="54" width="32" height="92" fill={p.ink} />
          <rect x="184" y="54" width="32" height="92" fill={p.ink} />
          <polygon points="80,34 62,56 98,56" fill={p.secondary} />
          <polygon points="200,34 182,56 218,56" fill={p.secondary} />
          <path d="M124 146 V112 C124 102 156 102 156 112 V146 Z" fill="#FEF3C7" />
        </g>
      );
    case 'footprints':
      return (
        <g>
          <ellipse cx="116" cy="108" rx="14" ry="24" transform="rotate(-12 116 108)" fill={p.primary} />
          <circle cx="104" cy="76" r="4" fill={p.primary} />
          <circle cx="113" cy="72" r="4.5" fill={p.primary} />
          <circle cx="123" cy="74" r="4" fill={p.primary} />
          <ellipse cx="164" cy="92" rx="14" ry="24" transform="rotate(10 164 92)" fill={p.secondary} />
          <circle cx="156" cy="60" r="4" fill={p.secondary} />
          <circle cx="166" cy="57" r="4.5" fill={p.secondary} />
          <circle cx="176" cy="61" r="4" fill={p.secondary} />
        </g>
      );
    case 'lantern':
      return (
        <g>
          <line x1="140" y1="32" x2="140" y2="54" stroke={p.ink} strokeWidth="4" />
          <rect x="124" y="52" width="32" height="10" rx="3" fill={p.ink} />
          <ellipse cx="140" cy="96" rx="40" ry="38" fill={p.primary} />
          <ellipse cx="140" cy="96" rx="22" ry="38" fill="#FB7185" opacity="0.55" />
          <rect x="124" y="132" width="32" height="10" rx="3" fill={p.ink} />
          <line x1="140" y1="142" x2="140" y2="160" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'family-tree':
    case 'extended-family':
    case 'nuclear-family':
      return (
        <g>
          <circle cx="140" cy="66" r="16" fill={p.primary} />
          <path d="M114 114 C114 92 166 92 166 114 Z" fill={p.primary} />
          <circle cx="94" cy="76" r="14" fill={p.secondary} />
          <path d="M72 118 C72 98 116 98 116 118 Z" fill={p.secondary} />
          <circle cx="186" cy="76" r="14" fill={p.secondary} />
          <path d="M164 118 C164 98 208 98 208 118 Z" fill={p.secondary} />
          <circle cx="120" cy="118" r="11" fill={p.ink} />
          <circle cx="160" cy="118" r="11" fill={p.ink} />
          <path d="M104 148 C104 132 136 132 136 148 Z M144 148 C144 132 176 132 176 148 Z" fill={p.ink} />
        </g>
      );

    // UNIT 5, 7, 10 - NATURE / EXPERIENCES / EARTH
    case 'ecotour':
    case 'habitat':
    case 'biodiversity':
    case 'flora-fauna':
    case 'reserve':
      return (
        <g>
          <path d="M40 144 Q140 116 240 144 V156 H40 Z" fill="#10B981" />
          <polygon points="88,136 114,72 140,136" fill="#047857" />
          <polygon points="146,136 178,60 210,136" fill="#059669" />
          <circle cx="76" cy="64" r="14" fill="#FBBF24" />
          <path d="M126 56 Q134 48 142 56 Q150 48 158 56" stroke={p.ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'snorkel':
    case 'coral':
    case 'water':
      return (
        <g>
          <path d="M36 122 Q70 106 104 122 T172 122 T244 122 V154 H36 Z" fill="#38BDF8" opacity="0.55" />
          <rect x="92" y="68" width="84" height="40" rx="16" fill={p.primary} />
          <rect x="102" y="76" width="28" height="24" rx="8" fill="#E0F2FE" />
          <rect x="138" y="76" width="28" height="24" rx="8" fill="#E0F2FE" />
          <path d="M184 52 V102 C184 114 176 118 164 118" stroke="#F59E0B" strokeWidth="8" strokeLinecap="round" fill="none" />
          <circle cx="80" cy="134" r="7" fill="#FB7185" />
          <circle cx="196" cy="136" r="8" fill="#F59E0B" />
        </g>
      );
    case 'gong':
    case 'dance':
      return (
        <g>
          <line x1="76" y1="54" x2="204" y2="54" stroke={p.ink} strokeWidth="8" strokeLinecap="round" />
          <line x1="88" y1="54" x2="88" y2="148" stroke={p.ink} strokeWidth="7" strokeLinecap="round" />
          <line x1="192" y1="54" x2="192" y2="148" stroke={p.ink} strokeWidth="7" strokeLinecap="round" />
          <circle cx="140" cy="102" r="36" fill="#D97706" stroke="#78350F" strokeWidth="4" />
          <circle cx="140" cy="102" r="14" fill="#FBBF24" />
        </g>
      );
    case 'mountain':
    case 'peak':
    case 'valley':
    case 'canyon':
    case 'landscape':
    case 'landform':
    case 'adventure':
      return (
        <g>
          <polygon points="48,144 126,50 204,144" fill={p.primary} />
          <polygon points="126,50 104,78 120,72 130,82 146,74" fill="#FFFFFF" />
          <polygon points="136,144 192,78 236,144" fill={p.secondary} />
          <circle cx="72" cy="58" r="14" fill="#FBBF24" />
        </g>
      );
    case 'camping':
      return (
        <g>
          <polygon points="140,56 72,144 208,144" fill={p.primary} />
          <polygon points="140,86 116,144 164,144" fill="#FEF08A" />
          <circle cx="78" cy="56" r="10" fill="#FDE68A" />
          <circle cx="196" cy="48" r="4" fill="#FBBF24" />
          <circle cx="212" cy="68" r="3.5" fill="#FBBF24" />
          <circle cx="104" cy="44" r="3" fill="#FBBF24" />
        </g>
      );
    case 'solar':
      return (
        <g>
          <circle cx="140" cy="98" r="22" fill="#F59E0B" />
          <ellipse cx="140" cy="98" rx="56" ry="26" fill="none" stroke={p.secondary} strokeWidth="2.5" strokeDasharray="6 4" />
          <ellipse cx="140" cy="98" rx="86" ry="42" fill="none" stroke={p.primary} strokeWidth="2.5" />
          <circle cx="196" cy="98" r="10" fill="#0284C7" />
          <circle cx="88" cy="66" r="8" fill="#10B981" />
          <circle cx="220" cy="84" r="7" fill="#E11D48" />
        </g>
      );
    case 'island':
    case 'beach-umbrella':
      return (
        <g>
          <path d="M40 130 Q140 112 240 130 V152 H40 Z" fill="#0EA5E9" opacity="0.55" />
          <path d="M78 130 Q140 94 202 130 Z" fill="#FDE68A" />
          <path d="M138 112 Q146 80 156 64" stroke="#92400E" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M156 64 Q130 50 116 68 M156 64 Q182 50 194 68 M156 64 Q158 38 178 44" stroke="#059669" strokeWidth="7" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'food-chain':
    case 'balance':
    case 'leaf-globe':
    case 'climate':
      return (
        <g>
          <circle cx="140" cy="98" r="46" fill="#0EA5E9" />
          <path d="M114 78 Q134 70 146 86 Q132 108 112 100 Z M156 96 Q176 92 178 116 Q160 128 148 112 Z" fill="#10B981" />
          <path d="M140 36 C168 36 184 54 184 62 C164 64 146 54 140 36 Z" fill="#059669" />
        </g>
      );
    case 'arctic':
      return (
        <g>
          <rect x="44" y="122" width="192" height="28" rx="6" fill="#38BDF8" opacity="0.45" />
          <polygon points="74,126 112,62 152,126" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
          <polygon points="134,126 168,78 206,126" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
        </g>
      );

    // UNIT 8 - TOURISM
    case 'itinerary':
    case 'map-phone':
    case 'agency':
    case 'permit':
      return (
        <g>
          <rect x="68" y="48" width="144" height="102" rx="12" fill="#FFFFFF" stroke={p.ink} strokeWidth="3.5" />
          <path d="M94 124 Q126 76 154 106 T192 72" stroke={p.primary} strokeWidth="5" strokeDasharray="8 6" fill="none" />
          <circle cx="94" cy="124" r="9" fill="#10B981" />
          <circle cx="192" cy="72" r="10" fill="#E11D48" />
        </g>
      );
    case 'suitcase':
    case 'suitcase-globe':
      return (
        <g>
          <rect x="116" y="46" width="48" height="20" rx="6" fill="none" stroke={p.ink} strokeWidth="6" />
          <rect x="84" y="64" width="112" height="82" rx="14" fill={p.primary} />
          <rect x="102" y="64" width="12" height="82" fill="#FBBF24" />
          <rect x="166" y="64" width="12" height="82" fill="#FBBF24" />
          <circle cx="102" cy="150" r="7" fill={p.ink} />
          <circle cx="178" cy="150" r="7" fill={p.ink} />
        </g>
      );
    case 'homestay':
      return (
        <g>
          <polygon points="140,46 66,98 214,98" fill={p.primary} />
          <rect x="88" y="98" width="104" height="50" rx="4" fill="#FFFBEB" stroke={p.ink} strokeWidth="3.5" />
          <rect x="128" y="114" width="24" height="34" rx="3" fill={p.secondary} />
          <circle cx="106" cy="118" r="8" fill="#38BDF8" />
          <circle cx="174" cy="118" r="8" fill="#38BDF8" />
        </g>
      );
    case 'ticket':
      return (
        <g>
          <rect x="58" y="68" width="164" height="64" rx="10" fill={p.primary} />
          <circle cx="58" cy="100" r="12" fill="#EEF2FF" />
          <circle cx="222" cy="100" r="12" fill="#EEF2FF" />
          <line x1="176" y1="74" x2="176" y2="126" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="6 5" />
          <rect x="84" y="86" width="72" height="10" rx="4" fill="#FFFFFF" />
          <rect x="84" y="104" width="48" height="8" rx="4" fill="#C7D2FE" />
        </g>
      );
    case 'smooth-flight':
      return (
        <g>
          <path d="M52 104 L214 68 L174 114 L132 106 L112 132 L106 102 Z" fill={p.primary} />
          <path d="M44 126 Q116 140 198 118" stroke={p.secondary} strokeWidth="4" strokeDasharray="8 6" fill="none" />
        </g>
      );

    // UNIT 9 - WORLD ENGLISHES
    case 'bilingual':
    case 'fluent':
    case 'translate':
      return (
        <g>
          <rect x="56" y="54" width="94" height="58" rx="16" fill={p.primary} />
          <rect x="130" y="86" width="94" height="58" rx="16" fill={p.secondary} />
          <text x="103" y="90" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700">EN</text>
          <text x="177" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700">VI</text>
        </g>
      );
    case 'globe-flags':
    case 'official':
    case 'circles':
      return (
        <g>
          <circle cx="140" cy="98" r="54" fill="none" stroke={p.secondary} strokeWidth="6" />
          <circle cx="140" cy="98" r="36" fill="none" stroke={p.primary} strokeWidth="6" />
          <circle cx="140" cy="98" r="18" fill={p.ink} />
        </g>
      );
    case 'dictionary':
    case 'memory':
      return (
        <g>
          <path d="M66 56 Q104 48 140 62 Q176 48 214 56 V140 Q176 132 140 146 Q104 132 66 140 Z" fill="#FFFFFF" stroke={p.primary} strokeWidth="4" />
          <line x1="140" y1="62" x2="140" y2="146" stroke={p.primary} strokeWidth="3.5" />
          <line x1="84" y1="82" x2="124" y2="82" stroke={p.ink} strokeWidth="4" strokeLinecap="round" />
          <line x1="84" y1="98" x2="120" y2="98" stroke={p.secondary} strokeWidth="4" strokeLinecap="round" />
          <line x1="156" y1="82" x2="196" y2="82" stroke={p.ink} strokeWidth="4" strokeLinecap="round" />
          <line x1="156" y1="98" x2="190" y2="98" stroke={p.secondary} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'magnifying':
      return (
        <g>
          <circle cx="128" cy="86" r="34" fill="#FFFFFF" stroke={p.primary} strokeWidth="8" />
          <line x1="152" y1="112" x2="188" y2="146" stroke={p.ink} strokeWidth="11" strokeLinecap="round" />
          <line x1="114" y1="82" x2="142" y2="82" stroke={p.secondary} strokeWidth="5" strokeLinecap="round" />
          <line x1="114" y1="96" x2="134" y2="96" stroke={p.secondary} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'headphones':
    case 'wireless':
      return (
        <g>
          <path d="M84 104 C84 56 196 56 196 104" stroke={p.ink} strokeWidth="10" fill="none" strokeLinecap="round" />
          <rect x="70" y="96" width="24" height="44" rx="10" fill={p.primary} />
          <rect x="186" y="96" width="24" height="44" rx="10" fill={p.primary} />
          <path d="M126 116 Q140 104 154 116 M118 128 Q140 112 162 128" stroke={p.secondary} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );

    // UNIT 11 - ELECTRONIC DEVICES
    case 'smartwatch':
      return (
        <g>
          <rect x="120" y="34" width="40" height="128" rx="10" fill={p.ink} />
          <rect x="104" y="62" width="72" height="72" rx="18" fill={p.primary} stroke="#FFFFFF" strokeWidth="4" />
          <path d="M116 100 H128 L136 82 L146 112 L154 96 H164" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );
    case 'ereader':
    case 'tablet':
    case 'touchscreen':
    case 'stylus':
      return (
        <g>
          <rect x="86" y="42" width="108" height="114" rx="12" fill={p.ink} />
          <rect x="96" y="54" width="88" height="86" rx="6" fill="#FFFFFF" />
          <line x1="110" y1="74" x2="170" y2="74" stroke={p.primary} strokeWidth="5" strokeLinecap="round" />
          <line x1="110" y1="92" x2="164" y2="92" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <line x1="110" y1="108" x2="156" y2="108" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="140" cy="148" r="4" fill="#CBD5E1" />
        </g>
      );
    case 'robot-vacuum':
      return (
        <g>
          <ellipse cx="140" cy="116" rx="66" ry="28" fill={p.ink} />
          <ellipse cx="140" cy="108" rx="64" ry="26" fill={p.primary} />
          <circle cx="140" cy="108" r="14" fill="#FFFFFF" />
          <circle cx="140" cy="108" r="6" fill={p.secondary} />
        </g>
      );
    case 'camcorder':
      return (
        <g>
          <rect x="74" y="70" width="104" height="62" rx="12" fill={p.primary} />
          <polygon points="178,86 212,68 212,132 178,114" fill={p.ink} />
          <circle cx="116" cy="101" r="18" fill="#FFFFFF" />
          <circle cx="116" cy="101" r="10" fill={p.ink} />
          <circle cx="158" cy="84" r="5" fill="#EF4444" />
        </g>
      );
    case 'laptop':
    case 'coder':
      return (
        <g>
          <rect x="72" y="54" width="136" height="78" rx="8" fill={p.ink} />
          <rect x="82" y="64" width="116" height="58" rx="4" fill={p.primary} />
          <path d="M116 84 L104 94 L116 104 M164 84 L176 94 L164 104 M144 80 L136 108" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M54 134 H226 L216 146 H64 Z" fill="#94A3B8" />
        </g>
      );
    case 'printer3d':
      return (
        <g>
          <rect x="78" y="44" width="124" height="106" rx="10" fill="none" stroke={p.ink} strokeWidth="6" />
          <line x1="78" y1="74" x2="202" y2="74" stroke={p.secondary} strokeWidth="6" />
          <polygon points="140,74 132,94 148,94" fill={p.primary} />
          <rect x="116" y="106" width="48" height="36" rx="4" fill={p.primary} opacity="0.85" />
          <line x1="116" y1="118" x2="164" y2="118" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="116" y1="130" x2="164" y2="130" stroke="#FFFFFF" strokeWidth="3" />
        </g>
      );

    // UNIT 12 - CAREER CHOICES
    case 'doctor':
      return (
        <g>
          <rect x="86" y="58" width="108" height="84" rx="14" fill="#FFFFFF" stroke={p.primary} strokeWidth="5" />
          <rect x="122" y="42" width="36" height="16" rx="6" fill={p.primary} />
          <path d="M140 78 V122 M118 100 H162" stroke="#10B981" strokeWidth="12" strokeLinecap="round" />
        </g>
      );
    case 'chef':
      return (
        <g>
          <circle cx="114" cy="76" r="24" fill="#FFFFFF" stroke={p.ink} strokeWidth="3.5" />
          <circle cx="140" cy="64" r="26" fill="#FFFFFF" stroke={p.ink} strokeWidth="3.5" />
          <circle cx="166" cy="76" r="24" fill="#FFFFFF" stroke={p.ink} strokeWidth="3.5" />
          <rect x="102" y="88" width="76" height="44" rx="6" fill="#FFFFFF" stroke={p.ink} strokeWidth="3.5" />
          <rect x="102" y="118" width="76" height="14" rx="4" fill={p.primary} />
        </g>
      );
    case 'mechanic':
    case 'vocational':
    case 'hands-on':
      return (
        <g>
          <circle cx="118" cy="96" r="30" fill="none" stroke={p.primary} strokeWidth="12" strokeDasharray="14 8" />
          <circle cx="118" cy="96" r="12" fill={p.ink} />
          <circle cx="168" cy="116" r="22" fill="none" stroke={p.secondary} strokeWidth="10" strokeDasharray="10 6" />
          <circle cx="168" cy="116" r="8" fill={p.ink} />
        </g>
      );
    case 'fashion':
      return (
        <g>
          <path d="M124 48 H156 L148 84 L176 144 H104 L132 84 Z" fill={p.primary} />
          <rect x="128" y="78" width="24" height="8" rx="3" fill="#FBBF24" />
          <circle cx="140" cy="40" r="6" fill={p.ink} />
        </g>
      );
    case 'architect':
    case 'teacher':
    case 'career-path':
    case 'compass':
    default:
      return (
        <g>
          <circle cx="140" cy="98" r="46" fill="#FFFFFF" stroke={p.primary} strokeWidth="6" />
          <polygon points="140,62 152,98 140,134 128,98" fill={p.primary} />
          <polygon points="140,62 152,98 128,98" fill="#EF4444" />
          <circle cx="140" cy="98" r="6" fill="#FFFFFF" />
        </g>
      );
  }
}

export const VocabIllustration: React.FC<VocabIllustrationProps> = ({
  item,
  className = '',
  hideCaption = false,
}) => {
  const palette = TONE_PALETTE[item.accentTone] || TONE_PALETTE.sky;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-200 flex flex-col items-center justify-center ${className}`}
      style={{
        background: `linear-gradient(155deg, ${palette.bgSoft} 0%, ${palette.bg} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 280 190"
        className="w-full h-full max-h-56"
        role="img"
        aria-label={item.visualCaptionEn}
      >
        <circle cx="40" cy="36" r="24" fill="#FFFFFF" opacity="0.45" />
        <circle cx="242" cy="156" r="32" fill="#FFFFFF" opacity="0.4" />
        {renderSceneArtwork(item.visualKey, palette)}
      </svg>
      {!hideCaption && (
        <p className="w-full px-4 py-2.5 text-xs text-slate-600 bg-white/85 border-t border-slate-200/70 text-center">
          {item.visualCaptionEn}
        </p>
      )}
    </div>
  );
};
