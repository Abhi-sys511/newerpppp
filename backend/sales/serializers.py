from rest_framework import serializers
from .models import Quotation
from crm.serializers import LeadSerializer
from django.contrib.auth import get_user_model

class QuotationSerializer(serializers.ModelSerializer):
    lead_name = serializers.ReadOnlyField(source='lead.name')

    class Meta:
        model = Quotation
        fields = ('id', 'lead', 'lead_name', 'items_description', 'total_amount', 'status', 'created_at')

    def validate(self, attrs):
        lead = attrs.get('lead')
        if lead is None and self.instance:
            lead = self.instance.lead
            
        if not lead:
            raise serializers.ValidationError("A valid lead is required.")
        
        lead_email = getattr(lead, 'email', None)
        if not lead_email:
            raise serializers.ValidationError("The associated lead must have a valid email address.")
            
        User = get_user_model()
        if not User.objects.filter(email__iexact=lead_email, role='CUSTOMER').exists():
            raise serializers.ValidationError(
                f"No registered customer found matching the lead's email: {lead_email}"
            )
            
        return attrs
