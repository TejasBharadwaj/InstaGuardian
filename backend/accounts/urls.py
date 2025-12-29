"""
URL routing for accounts app.
"""

from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('me/', views.current_user_view, name='current_user'),
    path('users/<int:user_id>/', views.user_profile_view, name='user_profile'),
    path('search/', views.search_users_view, name='search_users'),
]

