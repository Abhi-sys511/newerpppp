from rest_framework import viewsets, permissions
from .models import Project, Invoice
from .serializers import ProjectSerializer, InvoiceSerializer

class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, 'role', None) == 'TECHNICIAN':
            return Project.objects.filter(technician=user)
        elif getattr(user, 'role', None) == 'CUSTOMER':
            return Project.objects.filter(customer=user)
        elif getattr(user, 'role', None) == 'SALES_EXECUTIVE':
            return Project.objects.filter(quotation__lead__assigned_sales_exec=user)
        return Project.objects.all()

class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, 'role', None) == 'CUSTOMER':
            return Invoice.objects.filter(customer=user)
        elif getattr(user, 'role', None) == 'SALES_EXECUTIVE':
            return Invoice.objects.filter(project__quotation__lead__assigned_sales_exec=user)
        return Invoice.objects.all()
