"""
Views for post management.
"""

from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Post, Like
from .serializers import PostSerializer, PostCreateSerializer


class PostCreateView(generics.CreateAPIView):
    """
    Create a new post.
    
    POST /api/posts/create/
    Requires authentication.
    """
    queryset = Post.objects.all()
    serializer_class = PostCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        # Return full post data using PostSerializer
        post = serializer.instance
        response_serializer = PostSerializer(post, context={'request': request})
        headers = self.get_success_headers(response_serializer.data)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED, headers=headers)


class PostListView(generics.ListAPIView):
    """
    List all posts (feed).
    
    GET /api/posts/
    Returns posts ordered by creation date (newest first).
    """
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_context(self):
        """Add request to serializer context for is_liked field."""
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class PostDetailView(generics.RetrieveAPIView):
    """
    Get a specific post by ID.
    
    GET /api/posts/{id}/
    """
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_context(self):
        """Add request to serializer context for is_liked field."""
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class UserPostsView(generics.ListAPIView):
    """
    Get all posts by a specific user.
    
    GET /api/posts/user/{user_id}/
    """
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user_id = self.kwargs['user_id']
        return Post.objects.filter(user_id=user_id)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_post_view(request, post_id):
    """
    Delete a post.
    
    DELETE /api/posts/{post_id}/
    Only the post owner can delete their post.
    """
    try:
        post = Post.objects.get(id=post_id)
        if post.user != request.user:
            return Response(
                {'error': 'You do not have permission to delete this post.'},
                status=status.HTTP_403_FORBIDDEN
            )
        post.delete()
        return Response({'message': 'Post deleted successfully.'}, status=status.HTTP_200_OK)
    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found.'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST', 'DELETE'])
@permission_classes([permissions.IsAuthenticated])
def toggle_like_view(request, post_id):
    """
    Toggle like on a post.
    
    POST /api/posts/{post_id}/like/ - Like the post
    DELETE /api/posts/{post_id}/like/ - Unlike the post
    """
    try:
        post = Post.objects.get(id=post_id)
        like, created = Like.objects.get_or_create(user=request.user, post=post)
        
        if request.method == 'DELETE' or not created:
            # Unlike: delete the like if it exists
            like.delete()
            return Response({
                'liked': False,
                'likes_count': post.likes.count()
            }, status=status.HTTP_200_OK)
        else:
            # Like: already created above
            return Response({
                'liked': True,
                'likes_count': post.likes.count()
            }, status=status.HTTP_201_CREATED)
    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

