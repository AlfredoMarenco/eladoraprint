<?php

namespace App\Http\Middleware;

use App\Http\Controllers\Admin\QaFeedbackBotController;
use App\Models\BusinessSetting;
use App\Services\CmsBootstrapService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $qaContext = QaFeedbackBotController::resolveReviewerFromRequest($request);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'qaBot' => $qaContext,
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->hasAnyRole(['Admin', 'Administradora']) ? 'admin' : 'user',
                    'roles' => $user->getRoleNames(),
                    'is_admin' => $user->hasAnyRole(['Admin', 'Administradora']),
                ] : null,
            ],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'info' => $request->session()->get('info'),
            ],
            'crm_settings' => [
                'currency' => BusinessSetting::get('default_currency', 'MXN'),
                'company_name' => BusinessSetting::get('company_name', 'Eladora'),
                'company_email' => BusinessSetting::get('company_email', 'eladoraprint@gmail.com'),
                'company_phone' => BusinessSetting::get('company_phone', '9993 09 63 60'),
                'company_address' => BusinessSetting::get('company_address', 'Mérida, Yucatán.'),
                'company_tagline' => BusinessSetting::get('company_tagline', 'Taller de Impresión Fina • Diseño • Experiencias'),
                'date_format' => BusinessSetting::get('date_format', 'd/m/Y'),
                'document_logo_url' => ($docLogo = BusinessSetting::get('company_logo_path', '')) && Storage::disk('public')->exists($docLogo)
                    ? '/storage/'.ltrim($docLogo, '/')
                    : '/images/logo.png',
                'panel_logo_url' => ($panelLogo = BusinessSetting::get('panel_logo_path', '')) && Storage::disk('public')->exists($panelLogo)
                    ? '/storage/'.ltrim($panelLogo, '/')
                    : '/images/logo.png',
                'has_custom_document_logo' => (bool) ($docLogo && Storage::disk('public')->exists($docLogo)),
                'has_custom_panel_logo' => (bool) ($panelLogo && Storage::disk('public')->exists($panelLogo)),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'public_cms' => fn () => CmsBootstrapService::getPublicPayload(),
        ];
    }
}
