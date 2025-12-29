"""
Admin configuration for accounts app.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin interface for User model."""
    list_display = ['username', 'email', 'harassment_strikes', 'can_comment', 'is_staff', 'date_joined']
    list_filter = ['is_staff', 'is_superuser', 'harassment_strikes']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('InstaGuardian Fields', {
            'fields': ('harassment_strikes', 'bio', 'profile_picture')
        }),
    )

