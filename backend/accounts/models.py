"""
User account models for InstaGuardian.

This module defines the custom User model with harassment strike tracking.
"""

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom User model extending Django's AbstractUser.
    
    Adds harassment_strikes field to track user violations.
    When harassment_strikes > MAX_HARASSMENT_STRIKES (5), 
    user cannot comment but can still view posts.
    """
    
    harassment_strikes = models.IntegerField(
        default=0,
        help_text="Number of harassment violations. Max allowed: 5"
    )
    
    bio = models.TextField(
        max_length=500,
        blank=True,
        help_text="User biography/description"
    )
    
    profile_picture = models.ImageField(
        upload_to='profiles/',
        blank=True,
        null=True,
        help_text="User profile picture"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def can_comment(self):
        """
        Check if user can comment based on harassment strikes.
        
        Returns:
            bool: True if harassment_strikes <= MAX_HARASSMENT_STRIKES, False otherwise
        """
        from django.conf import settings
        return self.harassment_strikes <= settings.MAX_HARASSMENT_STRIKES
    
    def increment_strike(self):
        """
        Increment harassment strike count.
        Called when a toxic comment is detected.
        """
        self.harassment_strikes += 1
        self.save(update_fields=['harassment_strikes'])
    
    def decrement_strike(self):
        """
        Decrement harassment strike count.
        Called when user deletes their own toxic comment.
        """
        if self.harassment_strikes > 0:
            self.harassment_strikes -= 1
            self.save(update_fields=['harassment_strikes'])
    
    def __str__(self):
        return self.username

