<?php

namespace App\Http\Controllers;

use App\Models\CmsForm;
use App\Models\CmsFormSubmission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PublicFormController extends Controller
{
    public function submit(Request $request, string $slug): JsonResponse|RedirectResponse
    {
        $form = CmsForm::where('slug', $slug)->where('is_active', true)->firstOrFail();
        $fields = is_array($form->fields) ? $form->fields : [];

        $rules = [];
        foreach ($fields as $field) {
            $fid = $field['id'] ?? null;
            if (! $fid) {
                continue;
            }
            $fieldRules = [! empty($field['required']) ? 'required' : 'nullable'];
            if (($field['type'] ?? 'text') === 'email') {
                $fieldRules[] = 'email';
            } else {
                $fieldRules[] = 'string';
            }
            $fieldRules[] = 'max:2000';
            $rules["answers.{$fid}"] = $fieldRules;
        }

        $validated = $request->validate($rules);
        $answers = $validated['answers'] ?? [];

        $rawUniverse = strtolower((string) ($answers['universe'] ?? 'print'));
        $universe = str_contains($rawUniverse, 'moment')
            ? 'moments'
            : (str_contains($rawUniverse, 'studio') ? 'studio' : 'print');

        CmsFormSubmission::create([
            'cms_form_id' => $form->id,
            'payload' => $answers,
            'contact_name' => $answers['name'] ?? $answers['nombre'] ?? null,
            'contact_email' => $answers['email'] ?? $answers['correo'] ?? null,
            'contact_phone' => $answers['phone'] ?? $answers['telefono'] ?? $answers['whatsapp'] ?? null,
            'universe' => $universe,
            'source_url' => $request->input('source_url') ?: $request->headers->get('referer'),
            'status' => 'new',
        ]);

        $confirmation = $form->confirmation_message ?: '¡Gracias! Recibimos tu solicitud correctamente.';

        if ($request->expectsJson() || $request->wantsJson()) {
            return response()->json([
                'ok' => true,
                'message' => $confirmation,
            ]);
        }

        return back()->with('success', $confirmation);
    }
}
