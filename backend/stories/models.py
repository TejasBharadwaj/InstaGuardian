"""
Story models for InstaGuardian.

Stories are temporary posts that expire after 24 hours.
"""

from django.db import models
from django.conf import settings
from django.utils import timezone
from datetime import timedelta


class Story(models.Model):
    """
    Story model representing a temporary image story.
    
    Stories auto-expire after 24 hours.
    """
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='stories',
        help_text="User who created the story"
    )
    
    image = models.ImageField(
        upload_to='stories/',
        help_text="Story image file"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Stories'
    
    def __str__(self):
        return f"Story by {self.user.username} - {self.created_at}"
    
    @property
    def is_expired(self):
        """Check if story has expired (24 hours)."""
        return timezone.now() - self.created_at > timedelta(hours=24)
    
    @classmethod
    def get_active_stories(cls):
        """Get all non-expired stories."""
        cutoff_time = timezone.now() - timedelta(hours=24)
        return cls.objects.filter(created_at__gt=cutoff_time)

