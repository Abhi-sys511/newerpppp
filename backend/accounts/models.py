from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        SALES_EXECUTIVE = "SALES_EXECUTIVE", "Sales Executive"
        TECHNICIAN = "TECHNICIAN", "Technician"
        CUSTOMER_CARE = "CUSTOMER_CARE", "Customer Care"
        CUSTOMER = "CUSTOMER", "Customer"

    role = models.CharField(max_length=50, choices=Role.choices, default=Role.CUSTOMER)
    
    def __str__(self):
        return f"{self.username} ({self.role})"

class Attendance(models.Model):
    employee = models.ForeignKey('User', on_delete=models.CASCADE, related_name="attendance_records")
    date = models.DateField()
    check_in_time = models.TimeField(auto_now_add=True)

    class Meta:
        unique_together = ('employee', 'date')

    def __str__(self):
        return f"{self.employee.username} on {self.date}"

class LeaveRequest(models.Model):
    LEAVE_TYPE_CHOICES = (
        ("SICK", "Sick Leave"),
        ("CASUAL", "Casual Leave"),
        ("ANNUAL", "Annual Leave"),
    )
    STATUS_CHOICES = (
        ("PENDING", "Pending"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    )
    employee = models.ForeignKey('User', on_delete=models.CASCADE, related_name="leave_requests")
    from_date = models.DateField()
    to_date = models.DateField()
    leave_type = models.CharField(max_length=20, choices=LEAVE_TYPE_CHOICES)
    subject = models.CharField(max_length=255)
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")
    admin_remarks = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Leave for {self.employee.username}: {self.subject} ({self.status})"
