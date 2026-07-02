from rest_framework import serializers
from .models import Quotation
from crm.serializers import LeadSerializer

class QuotationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Quotation
        fields = '__all__'
