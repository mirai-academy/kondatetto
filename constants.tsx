
import React from 'react';
import { Users, Baby, User, Pizza, Globe } from 'lucide-react';
import { AppMode } from './types';

export const MODES = [
  {
    id: AppMode.FAMILY,
    title: '家族モード',
    description: '全員が元気に！タンパク質・カルシウム重視。',
    icon: <Users className="w-8 h-8 text-orange-500" />,
    color: 'bg-orange-50 border-orange-200'
  },
  {
    id: AppMode.CHILD_GROWTH,
    title: '子供成長モード',
    description: '成長期に必要なカルシウム・鉄分をたっぷり。',
    icon: <Baby className="w-8 h-8 text-blue-500" />,
    color: 'bg-blue-50 border-blue-200'
  },
  {
    id: AppMode.ADULT_CARE,
    title: '大人ケアモード',
    description: '一人暮らしや美容に。高タンパク・低糖質。',
    icon: <User className="w-8 h-8 text-green-500" />,
    color: 'bg-green-50 border-green-200'
  },
  {
    id: AppMode.CHEAT_DAY,
    title: 'チートデイ',
    description: '今日は作らない！ご褒美デリバリーを探す。',
    icon: <Pizza className="w-8 h-8 text-purple-500" />,
    color: 'bg-purple-50 border-purple-200'
  }
];

export const WORLD_CUISINE_CONFIG = {
  id: AppMode.WORLD_CUISINE,
  title: '世界のごはんモード',
  description: '異国の味を楽しもう。各国の伝統料理をご提案。',
  icon: <Globe className="w-8 h-8 text-red-500" />,
  color: 'bg-red-50 border-red-200'
};

export const TRENDING_DISHES = [
  { 
    id: '1', 
    name: 'オートミールリゾット', 
    tag: '話題', 
    image: 'https://images.unsplash.com/photo-1534939561122-3d290a5ad2a2?auto=format&fit=crop&q=80&w=400&h=300' 
  },
  { 
    id: '2', 
    name: 'プルドポークサンド', 
    tag: 'ガッツリ', 
    image: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&q=80&w=400&h=300' 
  },
  { 
    id: '3', 
    name: 'ブッダボウル', 
    tag: 'ヘルシー', 
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=400&h=300' 
  },
  { 
    id: '4', 
    name: '台湾大鶏排', 
    tag: 'トレンド', 
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=400&h=300' 
  },
];
