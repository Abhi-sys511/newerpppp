from django.contrib import admin
from .models import Quotation

@admin.register(Quotation)
class QuotationAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'lead', 'total_amount', 'status', 'created_at')
    list_filter = ('status',)
