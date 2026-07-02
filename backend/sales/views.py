from rest_framework import viewsets, permissions
from .models import Quotation
from .serializers import QuotationSerializer

class QuotationViewSet(viewsets.ModelViewSet):
    serializer_class = QuotationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if getattr(user, 'role', None) == 'CUSTOMER':
            return Quotation.objects.filter(lead__email__iexact=user.email)
        elif getattr(user, 'role', None) == 'SALES_EXECUTIVE':
            return Quotation.objects.filter(lead__assigned_sales_exec=user)
        return Quotation.objects.all()
