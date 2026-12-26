<!DOCTYPE html>
<html lang="es" translate="no" @class(['dark' => ($appearance ?? 'light') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="google" content="notranslate">

        {{-- Inline script to apply dark mode if explicitly set --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "light" }}';

                if (appearance === 'dark') {
                    document.documentElement.classList.add('dark');
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: #FAFAF8;
            }

            html.dark {
                background-color: #1C1917;
            }
        </style>

        @php
            $publicAppearance = [];
            try {
                if (! request()->is('admin*')) {
                    $publicAppearance = \App\Services\CmsBootstrapService::getPublicPayload()['appearance'] ?? [];
                }
            } catch (\Throwable) {
                $publicAppearance = [];
            }
            $publicFavicon = $publicAppearance['favicon_url'] ?? '/images/app-icon-192.png';
            $googleFontCatalog = [
                'Playfair Display' => 'Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600;1,700',
                'Cormorant Garamond' => 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600',
                'Lora' => 'Lora:ital,wght@0,400;0,600;0,700;1,400',
                'Libre Baskerville' => 'Libre+Baskerville:ital,wght@0,400;0,700;1,400',
                'Cinzel' => 'Cinzel:wght@400;600;700',
                'DM Serif Display' => 'DM+Serif+Display:ital@0;1',
                'Merriweather' => 'Merriweather:ital,wght@0,400;0,700;1,400',
                'Google Sans' => 'Google+Sans:wght@400;500;600;700',
                'Plus Jakarta Sans' => 'Plus+Jakarta+Sans:wght@300;400;500;600;700',
                'Montserrat' => 'Montserrat:wght@300;400;500;600;700',
                'Poppins' => 'Poppins:wght@300;400;500;600;700',
                'Inter' => 'Inter:wght@300;400;500;600;700',
                'Raleway' => 'Raleway:wght@300;400;500;600;700',
                'Lato' => 'Lato:wght@300;400;700',
            ];
            $selectedFamilies = array_unique(array_filter([
                'Google Sans',
                'Plus Jakarta Sans',
                'Playfair Display',
                $publicAppearance['heading_font'] ?? null,
                $publicAppearance['body_font'] ?? null,
                $publicAppearance['nav_font'] ?? null,
                $publicAppearance['button_font'] ?? null,
            ]));
            $fontQueryParts = [];
            foreach ($selectedFamilies as $fam) {
                if (isset($googleFontCatalog[$fam])) {
                    $fontQueryParts[] = 'family=' . $googleFontCatalog[$fam];
                }
            }
            $googleFontsHref = 'https://fonts.googleapis.com/css2?' . implode('&', $fontQueryParts) . '&display=swap';
            $customFonts = is_array($publicAppearance['custom_fonts'] ?? null) ? $publicAppearance['custom_fonts'] : [];
        @endphp

        <link rel="icon" href="{{ $publicFavicon }}">
        <link rel="apple-touch-icon" href="{{ $publicFavicon }}">
        <link rel="manifest" href="/manifest.webmanifest">
        <meta name="theme-color" content="#1C1917">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="apple-mobile-web-app-title" content="Eladora CRM">

        <script>
            window.__deferredPwaPrompt = null;
            window.addEventListener('beforeinstallprompt', function(e) {
                e.preventDefault();
                window.__deferredPwaPrompt = e;
                window.dispatchEvent(new CustomEvent('pwa-install-available'));
            });
            if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                    navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
            }
        </script>

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="{{ $googleFontsHref }}" rel="stylesheet">
        @if (count($customFonts) > 0)
            <style id="eladora-custom-fonts">
                @foreach ($customFonts as $cf)
                    @if (!empty($cf['family']) && !empty($cf['url']))
                        @font-face {
                            font-family: '{{ addslashes($cf['family']) }}';
                            src: url('{{ $cf['url'] }}') format('{{ $cf['format'] ?? 'woff2' }}');
                            font-weight: {{ $cf['weight'] ?? '400' }};
                            font-style: {{ $cf['style'] ?? 'normal' }};
                            font-display: swap;
                        }
                    @endif
                @endforeach
            </style>
        @endif

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
        @php
            $qaContext = \App\Http\Controllers\Admin\QaFeedbackBotController::resolveReviewerFromRequest(request());
        @endphp
        @if ($qaContext !== null)
            <script>
                window.__SAPIUS_QA_ADMIN__ = true;
                window.__SAPIUS_QA_CONTEXT__ = @json($qaContext);
            </script>
        @endif
        <script src="/js/qa-bot.js?v={{ @filemtime(public_path('js/qa-bot.js')) ?: 1 }}" defer></script>
    </body>
</html>
