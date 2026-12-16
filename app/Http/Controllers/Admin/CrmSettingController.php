<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BusinessSetting;
use App\Models\CrmTaskTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CrmSettingController extends Controller
{
    public function index(): Response
    {
        $settings = BusinessSetting::all()->keyBy('key');
        $templates = CrmTaskTemplate::with('items')->get();

        return Inertia::render('admin/crm/settings/index', [
            'settings' => $settings,
            'templates' => $templates,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'company_name' => 'required|string|max:255',
            'company_tagline' => 'nullable|string|max:255',
            'company_email' => 'required|email|max:255',
            'company_phone' => 'nullable|string|max:50',
            'company_website' => 'nullable|string|max:255',
            'company_address' => 'nullable|string|max:255',
            'default_currency' => 'required|string|max:10',
            'timezone' => 'required|string',
            'date_format' => 'required|string',
            'folio_prefix_print' => 'required|string|max:10',
            'folio_prefix_studio' => 'required|string|max:10',
            'folio_prefix_moments' => 'required|string|max:10',
            'folio_prefix_quote' => 'required|string|max:10',
            'folio_prefix_purchase' => 'required|string|max:10',
            'default_advance_percent' => 'required|numeric|min:0|max:100',
            'workshop_overhead_method' => 'required|in:percent,fixed,manual',
            'workshop_overhead_value' => 'required|numeric|min:0',
            'alert_upcoming_days' => 'required|integer|min:1',
            'alert_overdue_days' => 'required|integer|min:1',
            'bank_name' => 'nullable|string|max:120',
            'bank_beneficiary' => 'nullable|string|max:255',
            'bank_account' => 'nullable|string|max:60',
            'bank_clabe' => 'nullable|string|max:60',
        ]);

        foreach ($validated as $key => $value) {
            BusinessSetting::updateOrCreate(
                ['key' => $key],
                ['value' => (string) $value]
            );
        }

        return redirect()->back()->with('success', 'Configuración del CRM actualizada correctamente');
    }

    public function uploadLogos(Request $request): RedirectResponse
    {
        $request->validate([
            'document_logo' => 'nullable|file|mimes:png|max:4096',
            'panel_logo' => 'nullable|file|mimes:png|max:4096',
            'remove_document_logo' => 'nullable|boolean',
            'remove_panel_logo' => 'nullable|boolean',
        ], [
            'document_logo.mimes' => 'El logo de documentos debe estar en formato PNG.',
            'panel_logo.mimes' => 'El logo del panel debe estar en formato PNG.',
        ]);

        if ($request->boolean('remove_document_logo')) {
            $old = BusinessSetting::get('company_logo_path', '');
            if ($old && Storage::disk('public')->exists($old)) {
                Storage::disk('public')->delete($old);
            }
            BusinessSetting::updateOrCreate(['key' => 'company_logo_path'], ['value' => '']);
        }

        if ($request->boolean('remove_panel_logo')) {
            $old = BusinessSetting::get('panel_logo_path', '');
            if ($old && Storage::disk('public')->exists($old)) {
                Storage::disk('public')->delete($old);
            }
            BusinessSetting::updateOrCreate(['key' => 'panel_logo_path'], ['value' => '']);
        }

        if ($request->hasFile('document_logo')) {
            $old = BusinessSetting::get('company_logo_path', '');
            if ($old && Storage::disk('public')->exists($old)) {
                Storage::disk('public')->delete($old);
            }
            $path = $request->file('document_logo')->storeAs('branding', 'document-logo-'.time().'.png', 'public');
            BusinessSetting::updateOrCreate(['key' => 'company_logo_path'], ['value' => (string) $path]);
        }

        if ($request->hasFile('panel_logo')) {
            $old = BusinessSetting::get('panel_logo_path', '');
            if ($old && Storage::disk('public')->exists($old)) {
                Storage::disk('public')->delete($old);
            }
            $path = $request->file('panel_logo')->storeAs('branding', 'panel-logo-'.time().'.png', 'public');
            BusinessSetting::updateOrCreate(['key' => 'panel_logo_path'], ['value' => (string) $path]);
        }

        return redirect()->back()->with('success', 'Logos actualizados correctamente');
    }

    public function updateCompanyInfo(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'company_name' => 'required|string|max:255',
            'company_tagline' => 'nullable|string|max:255',
            'company_email' => 'required|email|max:255',
            'company_phone' => 'nullable|string|max:50',
            'company_website' => 'nullable|string|max:255',
            'company_address' => 'nullable|string|max:255',
        ]);

        foreach ($validated as $key => $value) {
            BusinessSetting::updateOrCreate(
                ['key' => $key],
                ['value' => (string) ($value ?? '')]
            );
        }

        return redirect()->back()->with('success', 'Datos de Eladora actualizados correctamente');
    }
}
