from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

class CustomUserCreationForm(UserAdmin.add_form):
    class Meta(UserAdmin.add_form.Meta):
        model = User
        fields = UserAdmin.add_form.Meta.fields + ('email', 'role',)

class CustomUserChangeForm(UserAdmin.form):
    class Meta(UserAdmin.form.Meta):
        model = User

class CustomUserAdmin(UserAdmin):
    add_form = CustomUserCreationForm
    form = CustomUserChangeForm
    model = User

    list_display = ('username', 'email', 'role', 'is_staff')
    
    fieldsets = UserAdmin.fieldsets + (
        ('Custom Fields', {'fields': ('role',)}),
    )
    
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Custom Fields', {
            'classes': ('wide',),
            'fields': ('email', 'role',),
        }),
    )

admin.site.register(User, CustomUserAdmin)
