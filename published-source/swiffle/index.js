const {
  registerBlockType
} = wp.blocks;
import './style.scss';
import Edit from './edit';
import save from './save';
import metadata from '../../block.json';
registerBlockType(metadata.name, {
  icon: {
    src: <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                <rect x="0" y="0" width="64" height="64" rx="12" fill="#f0f0f0" />
                <g transform="translate(64,0) scale(-1,1)">
                    <ellipse cx="32" cy="58" rx="10" ry="3" fill="#0057b7" fillOpacity="0.2" />
                    <rect x="10" y="14" width="28" height="36" rx="4" fill="#ffffff" stroke="#0057b7" strokeWidth="2" />
                    <rect x="16" y="10" width="28" height="36" rx="4" fill="#ffffff" stroke="#0057b7" strokeWidth="2" transform="rotate(20 32 62)" />

                    {}
                    <g transform="translate(24,32)">
                        <circle cx="0" cy="0" r="3" fill="#0057b7" />
                        <line x1="0" y1="0" x2="10" y2="0" stroke="#0057b7" strokeWidth="1.5" />
                        <line x1="0" y1="0" x2="-7" y2="-5" stroke="#0057b7" strokeWidth="1.5" />
                        <line x1="0" y1="0" x2="-5" y2="6" stroke="#0057b7" strokeWidth="1.5" />
                        <line x1="0" y1="0" x2="-2" y2="-9" stroke="#0057b7" strokeWidth="1.5" />
                        <circle cx="10" cy="0" r="2.4" fill="#0057b7" />
                        <circle cx="-7" cy="-5" r="2" fill="#0057b7" />
                        <circle cx="-5" cy="6" r="2.2" fill="#0057b7" />
                        <circle cx="-2" cy="-9" r="1.8" fill="#0057b7" />
                    </g>

                    {}
                    <g transform="scale(1,-1) translate(-2,-68)">
                        <path d="M22 48 C30 52, 44 40, 46 28" fill="none" stroke="#0057b7" strokeWidth="2" />
                        <polygon points="44,26 50,28 44,30" fill="#0057b7" />
                    </g>
                </g>
            </svg>
  },
  edit: Edit,
  save
});