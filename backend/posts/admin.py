"""
Admin configuration for posts app.
"""

from django.contrib import admin
from .models import Post


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    """Admin interface for Post model."""
    list_display = ['id', 'user', 'caption', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user__username', 'caption']

