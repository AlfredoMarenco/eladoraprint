<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\ClientController;
use App\Http\Controllers\Admin\CmsController;
use App\Http\Controllers\Admin\CrmApprovalController;
use App\Http\Controllers\Admin\CrmCalendarController;
use App\Http\Controllers\Admin\CrmDashboardController;
use App\Http\Controllers\Admin\CrmFinanceController;
use App\Http\Controllers\Admin\CrmOrderController;
use App\Http\Controllers\Admin\CrmPaymentController;
use App\Http\Controllers\Admin\CrmPurchaseController;
use App\Http\Controllers\Admin\CrmReportController;
use App\Http\Controllers\Admin\CrmSettingController;
use App\Http\Controllers\Admin\CrmSimulationController;
use App\Http\Controllers\Admin\CrmSupplierController;
use App\Http\Controllers\Admin\CrmTaskController;
use App\Http\Controllers\Admin\OpportunityController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\PostController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ProjectController;
use App\Http\Controllers\Admin\QaFeedbackBotController;
use App\Http\Controllers\Admin\QuotationController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\TestimonialController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Internal CRM Operations Control Center Routes
|--------------------------------------------------------------------------
*/

// Executive Dashboard
Route::get('/', [CrmDashboardController::class, 'index'])->name('dashboard');

// Clients & CRM Commercial Directory
Route::resource('clients', ClientController::class);

// Commercial Opportunities (Funnel / Leads)
Route::resource('opportunities', OpportunityController::class);
Route::post('opportunities/{opportunity}/convert-to-quotation', [OpportunityController::class, 'convertToQuotation'])
    ->name('opportunities.convert-to-quotation');
Route::post('opportunities/{opportunity}/convert-to-order', [OpportunityController::class, 'convertToOrder'])
    ->name('opportunities.convert-to-order');

// Quotations
Route::resource('quotations', QuotationController::class);
Route::post('quotations/{quotation}/status', [QuotationController::class, 'updateStatus'])
    ->name('quotations.update-status');
Route::post('quotations/{quotation}/convert-to-order', [QuotationController::class, 'convertToOrder'])
    ->name('quotations.convert-to-order');
Route::post('quotations/{quotation}/duplicate', [QuotationController::class, 'duplicate'])
    ->name('quotations.duplicate');
Route::get('quotations/{quotation}/pdf', [QuotationController::class, 'downloadPdf'])
    ->name('quotations.pdf');
Route::get('quotations/{quotation}/preview-pdf', [QuotationController::class, 'previewPdf'])
    ->name('quotations.preview-pdf');

// CRM Central Orders (Print, Studio, Moments)
Route::resource('crm-orders', CrmOrderController::class);
Route::post('crm-orders/{crmOrder}/operating-status', [CrmOrderController::class, 'updateOperatingStatus'])
    ->name('crm-orders.update-operating-status');
Route::post('crm-orders/{crmOrder}/commercial-status', [CrmOrderController::class, 'updateCommercialStatus'])
    ->name('crm-orders.update-commercial-status');

// Tasks & Activities
Route::post('crm-orders/{crmOrder}/tasks', [CrmTaskController::class, 'store'])
    ->name('crm-tasks.store');
Route::put('crm-tasks/{crmTask}', [CrmTaskController::class, 'update'])
    ->name('crm-tasks.update');
Route::post('crm-tasks/{crmTask}/status', [CrmTaskController::class, 'updateStatus'])
    ->name('crm-tasks.update-status');
Route::delete('crm-tasks/{crmTask}', [CrmTaskController::class, 'destroy'])
    ->name('crm-tasks.destroy');

// Approvals & Proofs
Route::post('crm-orders/{crmOrder}/approvals', [CrmApprovalController::class, 'store'])
    ->name('crm-approvals.store');
Route::put('crm-approvals/{crmApproval}', [CrmApprovalController::class, 'update'])
    ->name('crm-approvals.update');
Route::delete('crm-approvals/{crmApproval}', [CrmApprovalController::class, 'destroy'])
    ->name('crm-approvals.destroy');

// Financial: Customer Payments & Reversals
Route::post('crm-orders/{crmOrder}/payments', [CrmPaymentController::class, 'store'])
    ->name('crm-payments.store');
Route::post('crm-payments/{crmCustomerPayment}/reverse', [CrmPaymentController::class, 'reverse'])
    ->name('crm-payments.reverse');

// External Purchases & Commitments
Route::resource('purchases', CrmPurchaseController::class);
Route::post('purchases/{crmPurchase}/payments', [CrmPurchaseController::class, 'registerPayment'])
    ->name('purchases.register-payment');

// Suppliers
Route::resource('suppliers', CrmSupplierController::class);

// Calendar (Month, Week, Agenda)
Route::get('calendar', [CrmCalendarController::class, 'index'])->name('calendar.index');

// Finances Dashboard & Adjustments
Route::get('finances', [CrmFinanceController::class, 'index'])->name('finances.index');
Route::post('crm-orders/{crmOrder}/adjustments', [CrmFinanceController::class, 'storeAdjustment'])
    ->name('crm-orders.adjustments.store');
Route::post('crm-orders/{crmOrder}/cost-items', [CrmFinanceController::class, 'storeCostItem'])
    ->name('crm-orders.cost-items.store');

// Quotation Simulator
Route::get('simulations', [CrmSimulationController::class, 'index'])->name('simulations.index');
Route::post('simulations', [CrmSimulationController::class, 'store'])->name('simulations.store');
Route::post('simulations/{crmSimulationScenario}/duplicate', [CrmSimulationController::class, 'duplicate'])
    ->name('simulations.duplicate');
Route::post('simulations/{crmSimulationScenario}/convert-to-quotation', [CrmSimulationController::class, 'convertToQuotation'])
    ->name('simulations.convert-to-quotation');
Route::delete('simulations/{crmSimulationScenario}', [CrmSimulationController::class, 'destroy'])
    ->name('simulations.destroy');

// Reports & CSV Export
Route::get('reports', [CrmReportController::class, 'index'])->name('reports.index');
Route::get('reports/export-orders-csv', [CrmReportController::class, 'exportOrdersCsv'])->name('reports.export-orders-csv');

// CRM Settings
Route::get('crm-settings', [CrmSettingController::class, 'index'])->name('crm-settings.index');
Route::post('crm-settings', [CrmSettingController::class, 'update'])->name('crm-settings.update');
Route::post('crm-settings/logos', [CrmSettingController::class, 'uploadLogos'])->name('crm-settings.logos');
Route::post('crm-settings/company-info', [CrmSettingController::class, 'updateCompanyInfo'])->name('crm-settings.company-info');

/*
|--------------------------------------------------------------------------
| Website & Portfolio CMS Management Routes
|--------------------------------------------------------------------------
*/
Route::prefix('cms')->name('cms.')->group(function () {
    Route::get('/', [CmsController::class, 'overview'])->name('overview');

    Route::get('/appearance', [CmsController::class, 'appearance'])->name('appearance');
    Route::post('/appearance/save', [CmsController::class, 'saveAppearance'])->name('appearance.save');
    Route::post('/appearance/upload-font', [CmsController::class, 'uploadFont'])->name('appearance.upload-font');

    Route::get('/navigation', [CmsController::class, 'navigation'])->name('navigation');
    Route::post('/navigation/save', [CmsController::class, 'saveNavigation'])->name('navigation.save');

    Route::get('/media', [CmsController::class, 'media'])->name('media');
    Route::post('/media', [CmsController::class, 'uploadMedia'])->name('media.store');
    Route::post('/media/bulk-move', [CmsController::class, 'bulkMoveMedia'])->name('media.bulk-move');
    Route::post('/media/bulk-delete', [CmsController::class, 'bulkDestroyMedia'])->name('media.bulk-delete');
    Route::post('/media/folders', [CmsController::class, 'storeMediaFolder'])->name('media.folders.store');
    Route::post('/media/folders/{folder}/update', [CmsController::class, 'updateMediaFolder'])->name('media.folders.update');
    Route::post('/media/folders/{folder}/delete', [CmsController::class, 'destroyMediaFolder'])->name('media.folders.destroy');
    Route::post('/media/{cmsMedia}/update', [CmsController::class, 'updateMedia'])->name('media.post-update');
    Route::post('/media/{cmsMedia}/delete', [CmsController::class, 'destroyMedia'])->name('media.post-destroy');
    Route::post('/media/{cmsMedia}/replace', [CmsController::class, 'replaceMedia'])->name('media.replace');
    Route::get('/media/{cmsMedia}/download', [CmsController::class, 'downloadMedia'])->name('media.download');
    Route::put('/media/{cmsMedia}', [CmsController::class, 'updateMedia'])->name('media.update');
    Route::delete('/media/{cmsMedia}', [CmsController::class, 'destroyMedia'])->name('media.destroy');

    Route::get('/divisions', [CmsController::class, 'divisions'])->name('divisions');
    Route::post('/divisions', [CmsController::class, 'storeDivision'])->name('divisions.store');
    Route::put('/divisions/{cmsDivision}', [CmsController::class, 'updateDivision'])->name('divisions.update');
    Route::post('/divisions/reorder', [CmsController::class, 'reorderDivisions'])->name('divisions.reorder');

    Route::get('/banners', [CmsController::class, 'banners'])->name('banners');
    Route::post('/banners', [CmsController::class, 'storeBanner'])->name('banners.store');
    Route::put('/banners/{cmsBanner}', [CmsController::class, 'updateBanner'])->name('banners.update');
    Route::delete('/banners/{cmsBanner}', [CmsController::class, 'destroyBanner'])->name('banners.destroy');

    Route::get('/forms', [CmsController::class, 'forms'])->name('forms');
    Route::post('/forms', [CmsController::class, 'storeForm'])->name('forms.store');
    Route::put('/forms/{cmsForm}', [CmsController::class, 'updateForm'])->name('forms.update');
    Route::delete('/forms/{cmsForm}', [CmsController::class, 'destroyForm'])->name('forms.destroy');
    Route::put('/forms/submissions/{submission}', [CmsController::class, 'updateSubmission'])->name('forms.submissions.update');
    Route::post('/forms/submissions/{submission}/convert-crm', [CmsController::class, 'convertSubmissionToCrm'])->name('forms.submissions.convert');

    Route::get('/seo', [CmsController::class, 'seo'])->name('seo');
    Route::post('/seo/save', [CmsController::class, 'saveSeo'])->name('seo.save');
    Route::put('/seo/pages/{page}', [CmsController::class, 'updatePageSeo'])->name('seo.page.update');

    Route::get('/settings', [CmsController::class, 'settings'])->name('settings');
    Route::post('/settings/save', [CmsController::class, 'saveSettings'])->name('settings.save');
});

Route::post('pages/{page}/publish', [PageController::class, 'publish'])->name('pages.publish');
Route::post('pages/{page}/toggle-publish', [PageController::class, 'togglePublish'])->name('pages.toggle-publish');
Route::post('pages/{page}/duplicate', [PageController::class, 'duplicate'])->name('pages.duplicate');
Route::post('pages/{page}/save', [PageController::class, 'update'])->name('pages.post-save');
Route::post('pages/{page}/autosave', [PageController::class, 'autosave'])->name('pages.autosave');
Route::post('pages/{page}/delete', [PageController::class, 'destroy'])->name('pages.post-destroy');
Route::post('pages/{page}/versions/{version}/restore', [PageController::class, 'restoreVersion'])->name('pages.versions.restore');
Route::post('cms/templates', [PageController::class, 'storeTemplate'])->name('cms.templates.store');
Route::post('cms/templates/{template}/delete', [PageController::class, 'destroyTemplate'])->name('cms.templates.destroy');
Route::resource('pages', PageController::class);

Route::post('projects/{project}/duplicate', [ProjectController::class, 'duplicate'])->name('projects.duplicate');
Route::delete('projects/{project}/images/{image}', [ProjectController::class, 'destroyImage'])->name('projects.images.destroy');
Route::resource('projects', ProjectController::class);

Route::post('categories/reorder', [CategoryController::class, 'reorder'])->name('categories.reorder');
Route::resource('categories', CategoryController::class);

Route::resource('posts', PostController::class);
Route::resource('testimonials', TestimonialController::class);
Route::resource('services', ServiceController::class);

Route::post('products/{product}/duplicate', [ProductController::class, 'duplicate'])->name('products.duplicate');
Route::delete('products/{product}/images/{image}', [ProductController::class, 'destroyImage'])->name('products.images.destroy');
Route::resource('products', ProductController::class);
Route::resource('orders', OrderController::class);

Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
Route::post('settings', [SettingController::class, 'update'])->name('settings.update');

/*
|--------------------------------------------------------------------------
| QA Feedback Bot Routes
|--------------------------------------------------------------------------
*/
Route::get('qa-bot/reports', [QaFeedbackBotController::class, 'index'])->name('qa-bot.index');
Route::post('qa-bot/reports', [QaFeedbackBotController::class, 'store'])->name('qa-bot.store');
Route::patch('qa-bot/reports/{id}', [QaFeedbackBotController::class, 'update'])->name('qa-bot.update');
Route::delete('qa-bot/reports/{id}', [QaFeedbackBotController::class, 'destroy'])->name('qa-bot.destroy');
Route::get('qa-bot/screenshots/{filename}', [QaFeedbackBotController::class, 'screenshot'])->name('qa-bot.screenshot');
Route::post('qa-bot/revoke-pass', [QaFeedbackBotController::class, 'revokePass'])->name('qa-bot.revoke-pass');

