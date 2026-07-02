from rest_framework import serializers
from .models import Project, Invoice

class ProjectSerializer(serializers.ModelSerializer):
    customer_name = serializers.ReadOnlyField(source='customer.username')
    technician_name = serializers.ReadOnlyField(source='technician.username')
    quotation_description = serializers.ReadOnlyField(source='quotation.items_description')

    class Meta:
        model = Project
        fields = ('id', 'customer', 'customer_name', 'technician', 'technician_name', 'quotation', 'quotation_description', 'status', 'created_at')

class InvoiceSerializer(serializers.ModelSerializer):
    customer_name = serializers.ReadOnlyField(source='customer.username')
    project_description = serializers.ReadOnlyField(source='project.quotation.items_description')

    class Meta:
        model = Invoice
        fields = ('id', 'project', 'project_description', 'customer', 'customer_name', 'amount', 'status', 'created_at')
