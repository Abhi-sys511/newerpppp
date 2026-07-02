from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'role', 'password')
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            role=validated_data.get('role', 'CUSTOMER'),
            password=validated_data['password']
        )
        return user

from .models import Attendance, LeaveRequest

class AttendanceSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.username')

    class Meta:
        model = Attendance
        fields = ('id', 'employee', 'employee_name', 'date', 'check_in_time')
        read_only_fields = ('employee',)

    def validate(self, attrs):
        request = self.context.get('request')
        if not request:
            return attrs
        if request.user.role not in ['SALES_EXECUTIVE', 'TECHNICIAN', 'CUSTOMER_CARE']:
            raise serializers.ValidationError("Only employees can mark attendance.")
        
        date = attrs.get('date')
        if Attendance.objects.filter(employee=request.user, date=date).exists():
            raise serializers.ValidationError("Attendance already marked for today.")
            
        return attrs

class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.ReadOnlyField(source='employee.username')

    class Meta:
        model = LeaveRequest
        fields = (
            'id', 'employee', 'employee_name', 'from_date', 'to_date',
            'leave_type', 'subject', 'reason', 'status', 'admin_remarks', 'created_at'
        )
        read_only_fields = ('employee',)

    def validate(self, attrs):
        request = self.context.get('request')
        if not request:
            return attrs
            
        if self.instance: # Update/PATCH
            if request.user.role != 'ADMIN':
                if 'status' in attrs or 'admin_remarks' in attrs:
                    raise serializers.ValidationError("Only Admins can approve or reject leave requests.")
        else: # Creation
            if request.user.role not in ['SALES_EXECUTIVE', 'TECHNICIAN', 'CUSTOMER_CARE']:
                raise serializers.ValidationError("Only employees can apply for leave.")
            from_date = attrs.get('from_date')
            to_date = attrs.get('to_date')
            if from_date and to_date and from_date > to_date:
                raise serializers.ValidationError("From Date cannot be after To Date.")
                
        return attrs

    def create(self, validated_data):
        request = self.context.get('request')
        if request and request.user.role != 'ADMIN':
            validated_data['status'] = 'PENDING'
            validated_data['admin_remarks'] = None
        return super().create(validated_data)

class AdminUserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    employee_id = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'role', 'name', 'phone', 'employee_id')

    def get_name(self, obj):
        full_name = f"{obj.first_name} {obj.last_name}".strip()
        return full_name if full_name else obj.username

    def get_phone(self, obj):
        if hasattr(obj, 'phone') and obj.phone:
            return obj.phone
        if obj.role == 'CUSTOMER':
            from crm.models import Lead
            lead = Lead.objects.filter(email__iexact=obj.email).first()
            if lead:
                return lead.phone
        return None

    def get_employee_id(self, obj):
        if hasattr(obj, 'employee_id') and obj.employee_id:
            return obj.employee_id
        return None
