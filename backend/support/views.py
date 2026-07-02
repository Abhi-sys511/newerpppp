from rest_framework import viewsets, permissions
from .models import Ticket
from .serializers import TicketSerializer

class TicketViewSet(viewsets.ModelViewSet):
    serializer_class = TicketSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, 'role', None)
        if role == 'CUSTOMER':
            return Ticket.objects.filter(customer=user)
        elif role == 'TECHNICIAN':
            return Ticket.objects.filter(assigned_tech=user)
        elif role == 'SALES_EXECUTIVE':
            return Ticket.objects.filter(project__quotation__lead__assigned_sales_exec=user)
        return Ticket.objects.all()

    def perform_create(self, serializer):
        project = serializer.validated_data.get('project')
        serializer.save(customer=project.customer)
