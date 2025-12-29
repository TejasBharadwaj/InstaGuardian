"""
Post models for InstaGuardian.

This module defines the Post model for user-generated image posts.
"""

from django.db import models
from django.conf import settings


class Post(models.Model):
    """
    Post model representing an image post.
    
    Users can upload images with optional captions.
    Posts are displayed in the feed and on user profiles.
    """
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='posts',
        help_text="User who created the post"
    )
    
    image = models.ImageField(
        upload_to='posts/',
        help_text="Post image file"
    )
    
    caption = models.TextField(
        max_length=1000,
        blank=True,
        help_text="Optional caption for the post"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Post by {self.user.username} - {self.created_at}"


class Like(models.Model):
    """
    Like model representing a user's like on a post.
    
    Each user can like a post only once.
    """
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='likes',
        help_text="User who liked the post"
    )
    
    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name='likes',
        help_text="Post that was liked"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['user', 'post']  # One like per user per post
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} liked post {self.post.id}"

