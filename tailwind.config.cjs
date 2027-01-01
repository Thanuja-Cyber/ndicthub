module.exports={content:["./public/index.html","./public/views/*.html","./public/js/*.js","./src/pclab.js"],            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'Noto Sans Sinhala', 'sans-serif'],
                        display: ['Plus Jakarta Sans', 'Noto Sans Sinhala', 'sans-serif'],
                        mono: ['JetBrains Mono', 'monospace'],
                    },
                    colors: {
                        nd: {
                            navy: '#0F172A',
                            slate: '#1E293B',
                            canvas: '#F8FAFC',
                            blue: '#2563EB',
                            blueDark: '#1D4ED8',
                            amber: '#F59E0B',
                            emerald: '#10B981',
                            rose: '#F43F5E',
                        }
                    },
                    boxShadow: {
                        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
                        'card-hover': '0 10px 25px -5px rgba(15, 23, 42, 0.07), 0 4px 10px -2px rgba(15, 23, 42, 0.04)',
                    }
                }
            }
};
