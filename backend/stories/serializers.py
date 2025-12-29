"""
Serializers for story management.
"""

from rest_framework import serializers
from .models import Story
from accounts.serializers import UserSerializer


class StorySerializer(serializers.ModelSerializer):
    """
    Serializer for Story model.
    """
    user = UserSerializer(read_only=True)
    is_expired = serializers.ReadOnlyField()
    
    class Meta:
        model = Story
        fields = ['id', 'user', 'image', 'created_at', 'is_expired']
        read_only_fields = ['id', 'user', 'created_at']


class StoryCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating a new story.
    """
    class Meta:
        model = Story
        fields = ['image']
    
    def create(self, validated_data):
        """Create a new story for the current user."""
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

