"""
Serializers for post management.
"""

from rest_framework import serializers
from .models import Post
from accounts.serializers import UserSerializer


class PostSerializer(serializers.ModelSerializer):
    """
    Serializer for Post model.
    Includes user information, comment count, and like information.
    """
    user = UserSerializer(read_only=True)
    comment_count = serializers.SerializerMethodField()
    likes_count = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()
    
    class Meta:
        model = Post
        fields = ['id', 'user', 'image', 'caption', 'created_at', 'updated_at', 'comment_count', 'likes_count', 'is_liked']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']
    
    def get_comment_count(self, obj):
        """Return the number of comments on this post."""
        return obj.comments.count()
    
    def get_likes_count(self, obj):
        """Return the number of likes on this post."""
        return obj.likes.count()
    
    def get_is_liked(self, obj):
        """Return whether the current user has liked this post."""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(user=request.user).exists()
        return False


class PostCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating a new post.
    """
    class Meta:
        model = Post
        fields = ['image', 'caption']
    
    def create(self, validated_data):
        """Create a new post for the current user."""
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

