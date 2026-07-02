from django.contrib import admin
from .models import Ticket

@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ('subject', 'customer', 'assigned_care_exec', 'status', 'created_at')
    list_filter = ('status',)
