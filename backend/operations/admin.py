from django.contrib import admin
from .models import Project, Invoice

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'customer', 'technician', 'status', 'created_at')
    list_filter = ('status',)

@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'customer', 'amount', 'status', 'created_at')
    list_filter = ('status',)
