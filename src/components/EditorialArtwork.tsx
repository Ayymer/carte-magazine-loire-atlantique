import React from 'react';
import type { IllustrationVariant } from '../data/articles';

interface EditorialArtworkProps {
  variant: IllustrationVariant;
  className?: string;
}

/**
 * Bespoke botanical & cartographic editorial cover art per story.
 * Zero external image dependencies — cohesive sage, forest, celadon & warm cream magazine palette.
 */
export const EditorialArtwork: React.FC<EditorialArtworkProps> = ({ variant, className = '' }) => {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-full w-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={`grain-${variant}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="0.6" fill="#1F5A38" fillOpacity="0.06" />
          <circle cx="11" cy="12" r="0.6" fill="#1F5A38" fillOpacity="0.05" />
        </pattern>
      </defs>

      {variant === 'casson-velo' && (
        <g>
          <rect width="400" height="300" fill="#EBF3EC" />
          {/* Soft morning sun */}
          <circle cx="315" cy="72" r="42" fill="#F8F2DF" />
          {/* Rolling bocage hills */}
          <path d="M0 205 Q100 155 215 182 T400 172 L400 300 L0 300 Z" fill="#CDE2CC" />
          <path d="M0 232 Q130 192 260 218 T400 208 L400 300 L0 300 Z" fill="#9BC0A5" />
          {/* Winding country cycling path */}
          <path d="M-10 296 C95 258, 175 245, 255 232 C315 222, 360 220, 410 214" stroke="#F7FAF8" strokeWidth="18" strokeLinecap="round" />
          <path d="M-10 296 C95 258, 175 245, 255 232 C315 222, 360 220, 410 214" stroke="#7B9A85" strokeWidth="1.5" strokeDasharray="6 6" />
          {/* Bocage trees */}
          <g fill="#2C5E3B">
            <circle cx="66" cy="170" r="22" opacity="0.88" />
            <circle cx="88" cy="176" r="16" opacity="0.72" />
            <rect x="64" y="185" width="4" height="22" rx="2" fill="#1F5A38" />
            <circle cx="340" cy="166" r="18" opacity="0.8" />
            <rect x="338" y="178" width="3.5" height="18" rx="1.5" fill="#1F5A38" />
          </g>
          {/* Minimalist step-through electric bike silhouette */}
          <g transform="translate(152, 166)" stroke="#14261C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="22" cy="54" r="19" fill="#F7FAF8" fillOpacity="0.6" />
            <circle cx="86" cy="54" r="19" fill="#F7FAF8" fillOpacity="0.6" />
            <circle cx="22" cy="54" r="4" fill="#1F5A38" stroke="none" />
            <circle cx="86" cy="54" r="4" fill="#1F5A38" stroke="none" />
            {/* Low step-through frame */}
            <path d="M22 54 L46 54 L66 28 L78 28" />
            <path d="M46 54 L36 26" />
            <path d="M86 54 L72 18 L62 18" />
            {/* Saddle & basket */}
            <path d="M28 24 L44 24" strokeWidth="4.5" stroke="#1F5A38" />
            <rect x="75" y="16" width="16" height="12" rx="3" fill="#E8F3EB" stroke="#1F5A38" strokeWidth="2.5" />
            {/* Small electric bolt badge */}
            <path d="M52 44 L56 37 L54 42 L58 42 L53 49 L55 44 Z" fill="#1F5A38" stroke="none" />
          </g>
        </g>
      )}

      {variant === 'nantes-enfance' && (
        <g>
          <rect width="400" height="300" fill="#F1F6F2" />
          {/* Warm architectural arch window */}
          <path d="M115 260 L115 112 A85 85 0 0 1 285 112 L285 260 Z" fill="#DCECE2" />
          <path d="M135 260 L135 118 A65 65 0 0 1 265 118 L265 260 Z" fill="#F8F5EA" />
          {/* Gentle botanical leaves framing the window */}
          <path d="M35 280 C55 210, 92 178, 128 158" stroke="#2C5E3B" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="78" cy="212" rx="18" ry="9" transform="rotate(-32 78 212)" fill="#7B9A85" />
          <ellipse cx="102" cy="182" rx="16" ry="8" transform="rotate(-48 102 182)" fill="#2C5E3B" opacity="0.85" />
          <ellipse cx="62" cy="242" rx="20" ry="9" transform="rotate(-22 62 242)" fill="#9BC0A5" />
          {/* Warm house roof & heart/hand motif symbolizing Maison des Enfants */}
          <path d="M148 164 L200 120 L252 164" stroke="#1F5A38" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="164" y="162" width="72" height="62" rx="6" fill="#FFFFFF" stroke="#1F5A38" strokeWidth="3" />
          {/* Warm glowing doorway */}
          <path d="M188 224 L188 192 A12 12 0 0 1 212 192 L212 224 Z" fill="#CDE2CC" />
          {/* Paper birds / hopeful origami flying */}
          <path d="M292 98 L314 90 L306 108 L302 100 Z" fill="#1F5A38" opacity="0.75" />
          <path d="M326 76 L342 70 L336 83 L333 77 Z" fill="#7B9A85" />
          <circle cx="200" cy="84" r="16" fill="#E8DFC5" opacity="0.85" />
          {/* Ground line */}
          <rect x="0" y="256" width="400" height="44" fill="#CDE2CC" />
        </g>
      )}

      {variant === 'dumet-ile' && (
        <g>
          {/* Atlantic sky & celadon water */}
          <rect width="400" height="300" fill="#DCECE2" />
          <rect width="400" height="172" fill="#EEF6F1" />
          {/* Soft horizon clouds */}
          <rect x="44" y="54" width="92" height="14" rx="7" fill="#FFFFFF" opacity="0.8" />
          <rect x="268" y="42" width="76" height="12" rx="6" fill="#FFFFFF" opacity="0.75" />
          {/* Distant coastal line */}
          <path d="M0 172 L400 172" stroke="#9BC0A5" strokeWidth="1.5" />
          {/* Île Dumet silhouette */}
          <path d="M62 184 C105 156, 170 144, 232 148 C286 151, 326 168, 344 184 Z" fill="#CDE2CC" stroke="#2C5E3B" strokeWidth="2" />
          <path d="M98 184 C135 168, 195 162, 265 168 C295 170, 316 177, 328 184 Z" fill="#8FB39A" />
          {/* Historic Fort de Ré / stone watchtower on Dumet */}
          <rect x="192" y="130" width="26" height="24" rx="2" fill="#F7FAF8" stroke="#2C5E3B" strokeWidth="2.5" />
          <rect x="188" y="126" width="34" height="6" rx="1.5" fill="#2C5E3B" />
          <line x1="205" y1="126" x2="205" y2="110" stroke="#2C5E3B" strokeWidth="2" />
          {/* Sea ripples */}
          <path d="M40 212 Q78 205 116 212 T192 212" stroke="#7B9A85" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <path d="M210 236 Q254 228 298 236 T372 236" stroke="#7B9A85" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M76 258 Q122 251 168 258" stroke="#2C5E3B" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
          {/* Terns / seabirds gliding */}
          <path d="M108 98 Q118 88 128 98 Q138 88 148 98" stroke="#1F5A38" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M254 88 Q262 80 270 88 Q278 80 286 88" stroke="#1F5A38" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M156 76 Q162 70 168 76 Q174 70 180 76" stroke="#4B6355" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      )}

      {variant === 'ancenis-loire' && (
        <g>
          <rect width="400" height="300" fill="#EDF5EE" />
          <circle cx="88" cy="74" r="34" fill="#F7F1DC" />
          {/* Distant Loire banks */}
          <path d="M0 168 Q120 150 240 162 T400 156 L400 190 L0 190 Z" fill="#B7D4BC" />
          {/* Loire river water band */}
          <rect x="0" y="182" width="400" height="72" fill="#DCECE2" />
          <path d="M24 212 L118 212 M168 228 L278 228 M298 206 L376 206" stroke="#8EB19B" strokeWidth="2" strokeLinecap="round" />
          {/* Suspension bridge silhouette (Pont d'Ancenis) */}
          <line x1="0" y1="176" x2="400" y2="176" stroke="#2C5E3B" strokeWidth="4" />
          <rect x="116" y="114" width="10" height="74" rx="2" fill="#1F5A38" />
          <rect x="274" y="114" width="10" height="74" rx="2" fill="#1F5A38" />
          <path d="M0 168 Q60 155 121 118 Q200 174 279 118 Q340 155 400 168" stroke="#2C5E3B" strokeWidth="2.5" fill="none" />
          {/* Vertical cables */}
          {[148, 174, 200, 226, 252].map((x) => (
            <line key={x} x1={x} y1="150" x2={x} y2="176" stroke="#4B6355" strokeWidth="1.2" opacity="0.65" />
          ))}
          {/* Foreground cycle greenway */}
          <path d="M0 248 L400 248 L400 300 L0 300 Z" fill="#CDE2CC" />
          <path d="M0 268 L400 268" stroke="#F7FAF8" strokeWidth="10" />
          <path d="M0 268 L400 268" stroke="#7B9A85" strokeWidth="1.5" strokeDasharray="8 8" />
        </g>
      )}

      {variant === 'varades-tiers-lieu' && (
        <g>
          <rect width="400" height="300" fill="#F4F8F4" />
          {/* Warm pendant lamps */}
          <line x1="130" y1="0" x2="130" y2="74" stroke="#4B6355" strokeWidth="2" />
          <path d="M106 74 A24 20 0 0 1 154 74 Z" fill="#2C5E3B" />
          <circle cx="130" cy="82" r="10" fill="#F5EBC7" />
          <line x1="270" y1="0" x2="270" y2="74" stroke="#4B6355" strokeWidth="2" />
          <path d="M246 74 A24 20 0 0 1 294 74 Z" fill="#2C5E3B" />
          <circle cx="270" cy="82" r="10" fill="#F5EBC7" />
          {/* Shared wooden/botanical table */}
          <rect x="52" y="182" width="296" height="18" rx="6" fill="#2C5E3B" />
          <rect x="78" y="200" width="12" height="72" rx="3" fill="#4B6355" />
          <rect x="310" y="200" width="12" height="72" rx="3" fill="#4B6355" />
          {/* Tea pot, cups, potted plant & wrench icon on table */}
          <circle cx="144" cy="164" r="18" fill="#CDE2CC" stroke="#1F5A38" strokeWidth="2.5" />
          <path d="M162 158 C174 156, 174 170, 162 169" stroke="#1F5A38" strokeWidth="2.5" fill="none" />
          <rect x="192" y="160" width="24" height="22" rx="4" fill="#FFFFFF" stroke="#1F5A38" strokeWidth="2.5" />
          <rect x="242" y="156" width="26" height="26" rx="5" fill="#9BC0A5" stroke="#1F5A38" strokeWidth="2.5" />
          {/* Botanical sprig from pot */}
          <path d="M255 156 C255 135, 240 124, 232 118 M255 156 C258 134, 272 122, 282 116" stroke="#1F5A38" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="230" cy="116" r="8" fill="#7B9A85" />
          <circle cx="284" cy="114" r="7" fill="#2C5E3B" />
          {/* Warm circular community halos */}
          <circle cx="96" cy="136" r="18" fill="#DCECE2" />
          <circle cx="304" cy="136" r="18" fill="#DCECE2" />
        </g>
      )}

      {variant === 'chateaubriant-maison' && (
        <g>
          <rect width="400" height="300" fill="#ECF4ED" />
          {/* Soft green meadow & avenue */}
          <rect x="0" y="220" width="400" height="80" fill="#CDE2CC" />
          <path d="M165 300 L188 220 L212 220 L235 300 Z" fill="#F7FAF8" />
          {/* Welcoming public building (Maison du Département) */}
          <rect x="92" y="108" width="216" height="114" rx="8" fill="#FFFFFF" stroke="#2C5E3B" strokeWidth="2.5" />
          <path d="M80 112 L200 58 L320 112 Z" fill="#2C5E3B" />
          {/* Windows */}
          {[116, 152, 224, 260].map((x) => (
            <rect key={x} x={x} y="132" width="24" height="32" rx="4" fill="#DCECE2" stroke="#7B9A85" strokeWidth="1.5" />
          ))}
          {/* Open doorway */}
          <path d="M184 222 L184 176 A16 16 0 0 1 216 176 L216 222 Z" fill="#1F5A38" />
          <circle cx="208" cy="198" r="2.5" fill="#F7FAF8" />
          {/* Flanking trees */}
          <circle cx="48" cy="176" r="28" fill="#8FB39A" />
          <rect x="45" y="196" width="6" height="30" rx="2" fill="#2C5E3B" />
          <circle cx="354" cy="176" r="28" fill="#8FB39A" />
          <rect x="351" y="196" width="6" height="30" rx="2" fill="#2C5E3B" />
        </g>
      )}

      {variant === 'saint-nazaire-college' && (
        <g>
          <rect width="400" height="300" fill="#EFF6F1" />
          {/* Modern bright college facade */}
          <rect x="36" y="74" width="328" height="118" rx="10" fill="#FFFFFF" stroke="#7B9A85" strokeWidth="2" />
          {[62, 118, 174, 230, 286].map((x) => (
            <rect key={x} x={x} y="98" width="40" height="54" rx="4" fill="#DCECE2" />
          ))}
          {/* Green courtyard oasis */}
          <path d="M0 192 L400 192 L400 300 L0 300 Z" fill="#D7E9DC" />
          {/* Permeable curved pathways & planted islands */}
          <ellipse cx="122" cy="248" rx="76" ry="30" fill="#9BC0A5" />
          <ellipse cx="294" cy="240" rx="64" ry="26" fill="#8FB39A" />
          {/* Courtyard shade trees */}
          <g>
            <circle cx="104" cy="196" r="32" fill="#2C5E3B" opacity="0.9" />
            <circle cx="132" cy="204" r="22" fill="#1F5A38" opacity="0.75" />
            <rect x="102" y="218" width="6" height="32" rx="3" fill="#14261C" />
            <circle cx="292" cy="194" r="28" fill="#2C5E3B" opacity="0.85" />
            <rect x="289" y="214" width="6" height="28" rx="3" fill="#14261C" />
          </g>
          {/* Wooden amphitheater bench */}
          <rect x="180" y="232" width="54" height="10" rx="4" fill="#F7FAF8" stroke="#2C5E3B" strokeWidth="2" />
        </g>
      )}

      {variant === 'briere-marais' && (
        <g>
          <rect width="400" height="300" fill="#EDF5F0" />
          {/* Marsh water channels */}
          <rect x="0" y="170" width="400" height="130" fill="#DCECE2" />
          {/* Marsh islands */}
          <path d="M0 190 Q95 162 195 182 L175 215 L0 215 Z" fill="#B6D3BA" />
          <path d="M225 184 Q315 164 400 180 L400 220 L215 220 Z" fill="#A5C7AA" />
          {/* Traditional Brière thatched cottage (chaumière) */}
          <path d="M262 162 L308 124 L354 162 Z" fill="#4B6355" />
          <rect x="274" y="160" width="68" height="30" rx="2" fill="#FFFFFF" stroke="#2C5E3B" strokeWidth="2" />
          <rect x="300" y="170" width="14" height="20" rx="2" fill="#1F5A38" />
          {/* Wooden boardwalk / chaland boat */}
          <path d="M98 234 L196 234 L182 248 L112 248 Z" fill="#2C5E3B" />
          <line x1="168" y1="234" x2="188" y2="196" stroke="#14261C" strokeWidth="2.5" strokeLinecap="round" />
          {/* Foreground reeds (roselières) */}
          {[32, 46, 62, 344, 360, 374].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1="300" x2={x + (idx % 2 === 0 ? 6 : -6)} y2={208 + (idx % 3) * 14} stroke="#1F5A38" strokeWidth="2.5" strokeLinecap="round" />
              <ellipse cx={x + (idx % 2 === 0 ? 5 : -5)} cy={218 + (idx % 3) * 14} rx="3.5" ry="9" fill="#2C5E3B" />
            </g>
          ))}
        </g>
      )}

      {variant === 'pornic-littoral' && (
        <g>
          <rect width="400" height="300" fill="#EFF6F2" />
          {/* Atlantic ocean */}
          <rect x="0" y="176" width="400" height="124" fill="#DCECE2" />
          {/* Rocky Jade Coast headland */}
          <path d="M0 150 Q78 134 156 176 L192 224 L0 236 Z" fill="#9BC0A5" stroke="#2C5E3B" strokeWidth="2" />
          <path d="M0 156 Q68 144 138 176 L124 196 L0 198 Z" fill="#CDE2CC" />
          {/* Iconic Pays de Retz pêcherie on stilts */}
          <g stroke="#2C5E3B" strokeWidth="2.5" strokeLinecap="round">
            <line x1="144" y1="168" x2="236" y2="168" />
            <line x1="236" y1="168" x2="236" y2="232" />
            <line x1="274" y1="168" x2="274" y2="232" />
            <line x1="216" y1="168" x2="216" y2="226" />
            <rect x="228" y="136" width="48" height="32" rx="2" fill="#FFFFFF" />
            <path d="M222 138 L252 118 L282 138 Z" fill="#1F5A38" />
            {/* Fishing net pole */}
            <line x1="276" y1="154" x2="322" y2="124" />
            <line x1="322" y1="124" x2="322" y2="188" strokeDasharray="3 3" />
            <path d="M304 188 Q322 198 340 188" fill="none" />
          </g>
          {/* Coastal path dashed line */}
          <path d="M18 168 Q70 158 118 176" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
          {/* Ocean ripples */}
          <path d="M184 252 Q240 245 296 252" stroke="#7B9A85" strokeWidth="2" strokeLinecap="round" />
          <path d="M250 274 Q306 268 362 274" stroke="#7B9A85" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {variant === 'grand-lieu-lac' && (
        <g>
          <rect width="400" height="300" fill="#EDF5F0" />
          {/* Wide shallow mirror lake */}
          <rect x="0" y="148" width="400" height="152" fill="#DCECE2" />
          {/* Distant wooded shore of Grand-Lieu */}
          <path d="M0 148 Q64 128 128 142 T262 138 T400 144 L400 156 L0 156 Z" fill="#9BC0A5" />
          {/* Floating waterlily pads & reflections */}
          <ellipse cx="146" cy="222" rx="22" ry="7" fill="#8FB39A" />
          <ellipse cx="176" cy="232" rx="14" ry="5" fill="#7B9A85" />
          <ellipse cx="264" cy="212" rx="26" ry="8" fill="#8FB39A" />
          {/* Wooden bird observatory deck on right */}
          <rect x="288" y="136" width="76" height="58" rx="4" fill="#2C5E3B" />
          <rect x="298" y="152" width="56" height="14" rx="2" fill="#F7FAF8" />
          <line x1="302" y1="194" x2="302" y2="236" stroke="#14261C" strokeWidth="3.5" />
          <line x1="350" y1="194" x2="350" y2="236" stroke="#14261C" strokeWidth="3.5" />
          {/* Graceful heron/spoonbill silhouettes in flight */}
          <path d="M84 88 Q102 72 122 86 Q142 74 160 88" stroke="#1F5A38" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M174 66 Q186 56 198 66 Q210 56 222 66" stroke="#4B6355" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Foreground reeds */}
          <path d="M24 300 C28 242, 34 210, 44 186 M42 300 C46 250, 56 222, 66 202" stroke="#1F5A38" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {variant === 'clisson-garenne' && (
        <g>
          <rect width="400" height="300" fill="#F0F6F1" />
          {/* Soft Tuscan-inspired hillside of Clisson */}
          <path d="M0 198 Q125 148 255 178 T400 164 L400 300 L0 300 Z" fill="#CDE2CC" />
          {/* Sèvre Nantaise curve */}
          <path d="M0 248 Q145 216 270 242 T400 228 L400 300 L0 300 Z" fill="#DCECE2" />
          {/* Villa Lemot & colonnade */}
          <rect x="136" y="114" width="128" height="68" rx="3" fill="#FFFFFF" stroke="#2C5E3B" strokeWidth="2.5" />
          <path d="M126 116 L200 84 L274 116 Z" fill="#7B9A85" />
          {[154, 176, 198, 220, 242].map((x) => (
            <line key={x} x1={x} y1="126" x2={x} y2="178" stroke="#2C5E3B" strokeWidth="3" />
          ))}
          {/* Umbrella pine & cypress silhouettes */}
          <path d="M68 194 L68 124" stroke="#2C5E3B" strokeWidth="4" />
          <ellipse cx="68" cy="116" rx="34" ry="15" fill="#1F5A38" />
          <path d="M324 190 C316 142, 322 104, 330 88 C338 104, 344 142, 336 190 Z" fill="#2C5E3B" />
          <path d="M352 194 C346 156, 350 128, 356 116 C362 128, 366 156, 360 194 Z" fill="#4B6355" />
        </g>
      )}

      {variant === 'vallet-cantines' && (
        <g>
          <rect width="400" height="300" fill="#EFF6F0" />
          {/* Sunlit vineyard / agricultural rows */}
          <path d="M0 165 Q140 135 280 158 T400 148 L400 300 L0 300 Z" fill="#CDE2CC" />
          <path d="M-10 210 Q140 180 280 202 T410 192" stroke="#7B9A85" strokeWidth="2" strokeDasharray="8 6" />
          <path d="M-10 245 Q150 218 290 236 T410 226" stroke="#7B9A85" strokeWidth="2" strokeDasharray="8 6" />
          {/* Harvest crate / bowl of local organic produce */}
          <g transform="translate(132, 114)">
            <path d="M16 74 L120 74 L110 116 L26 116 Z" fill="#FFFFFF" stroke="#2C5E3B" strokeWidth="3" strokeLinejoin="round" />
            <line x1="20" y1="94" x2="116" y2="94" stroke="#7B9A85" strokeWidth="2" />
            {/* Apples, squash & leafy greens */}
            <circle cx="48" cy="64" r="18" fill="#8FB39A" stroke="#1F5A38" strokeWidth="2.5" />
            <circle cx="84" cy="62" r="20" fill="#CDE2CC" stroke="#1F5A38" strokeWidth="2.5" />
            <circle cx="66" cy="54" r="16" fill="#2C5E3B" />
            <path d="M66 38 C66 26, 78 22, 86 24" stroke="#1F5A38" strokeWidth="3" strokeLinecap="round" fill="none" />
            <ellipse cx="98" cy="46" rx="14" ry="7" transform="rotate(-24 98 46)" fill="#4B6355" />
          </g>
        </g>
      )}

      {/* Subtle paper grain overlay */}
      <rect width="400" height="300" fill={`url(#grain-${variant})`} />
    </svg>
  );
};
