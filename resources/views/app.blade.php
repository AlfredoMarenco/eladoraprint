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

        <link rel="icon" href="/images/app-icon-192.png" type="image/png">
        <link rel="apple-touch-icon" href="/images/app-icon-512.png">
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
        <link href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600;1,700&display=swap" rel="stylesheet">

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
