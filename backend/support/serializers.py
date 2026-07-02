from rest_framework import serializers
from .models import Ticket

class TicketSerializer(serializers.ModelSerializer):
    customer = serializers.PrimaryKeyRelatedField(read_only=True)
    customer_name = serializers.ReadOnlyField(source='customer.username')
    assigned_tech_name = serializers.ReadOnlyField(source='assigned_tech.username')
    project_description = serializers.ReadOnlyField(source='project.quotation.items_description')

    class Meta:
        model = Ticket
        fields = (
            'id', 'project', 'project_description', 'customer', 'customer_name',
            'assigned_care_exec', 'assigned_tech', 'assigned_tech_name',
            'subject', 'description', 'status', 'created_at'
        )

    def validate(self, attrs):
        project = attrs.get('project')
        if project is None and self.instance:
            project = self.instance.project
            
        if not project:
            raise serializers.ValidationError("A valid project is required.")
            
        # Verify that the project status is COMPLETED
        if project.status != 'COMPLETED':
            raise serializers.ValidationError("Tickets can only be raised for COMPLETED projects.")
            
        # Verify customer owns the project
        request = self.context.get('request')
        if request and getattr(request.user, 'role', None) == 'CUSTOMER':
            if project.customer != request.user:
                raise serializers.ValidationError("You do not own this project.")
                
        return attrs
