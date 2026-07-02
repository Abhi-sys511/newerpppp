from django.db import models
from crm.models import Lead

class Quotation(models.Model):
    STATUS_CHOICES = (
        ("PENDING", "Pending"),
        ("ACCEPTED", "Accepted"),
        ("REJECTED", "Rejected"),
    )
    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, related_name="quotations")
    items_description = models.TextField()
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Quotation for {self.lead.name} - {self.status}"

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        old_status = None
        if not is_new:
            old_status = Quotation.objects.get(pk=self.pk).status
            
        super().save(*args, **kwargs)
        
        if self.status == "ACCEPTED" and (is_new or old_status != "ACCEPTED"):
            from operations.models import Project
            from django.contrib.auth import get_user_model
            from django.db.models import Count
            
            User = get_user_model()
            customer = User.objects.filter(email__iexact=self.lead.email, role='CUSTOMER').first()
            if customer:
                # Find the technician with the lowest number of assigned projects
                technician = User.objects.filter(role='TECHNICIAN').annotate(
                    project_count=Count('assigned_projects')
                ).order_by('project_count').first()
                
                Project.objects.get_or_create(
                    quotation=self,
                    defaults={
                        'customer': customer,
                        'technician': technician,
                        'status': 'SCHEDULED'
                    }
                )
