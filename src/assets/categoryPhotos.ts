import type { StaticImageData } from 'next/image'
import type { CategoryKey } from '@/lib/recipes'

import breakfast from './category_images/category_breakfast.jpg'
import breakfast_2 from './category_images/breakfast/breakfast_2.jpg'
import breakfast_3 from './category_images/breakfast/breakfast_3.jpg'
import breakfast_4 from './category_images/breakfast/breakfast_4.jpg'
import breakfast_5 from './category_images/breakfast/breakfast_5.jpg'
import breakfast_6 from './category_images/breakfast/breakfast_6.jpg'
import soups from './category_images/category_soups.jpg'
import soup_2 from './category_images/soups/soup_2.jpg'
import soup_3 from './category_images/soups/soup_3.jpg'
import soup_4 from './category_images/soups/soup_4.jpg'
import soup_5 from './category_images/soups/soup_5.jpg'
import soup_6 from './category_images/soups/soup_6.jpg'
import soup_7 from './category_images/soups/soup_7.jpg'
import soup_8 from './category_images/soups/soup_8.jpg'
import salads from './category_images/category_salads.jpg'
import salad_2 from './category_images/salads/salad_2.jpg'
import salad_3 from './category_images/salads/salad_3.jpg'
import salad_4 from './category_images/salads/salad_4.jpg'
import salad_5 from './category_images/salads/salad_5.jpg'
import salad_6 from './category_images/salads/salad_6.jpg'
import salad_7 from './category_images/salads/salad_7.jpg'
import dinner from './category_images/category_dinner.jpg'
import dinner_2 from './category_images/dinner/dinner_2.jpg'
import dinner_3 from './category_images/dinner/dinner_3.jpg'
import dinner_4 from './category_images/dinner/dinner_4.jpg'
import dinner_5 from './category_images/dinner/dinner_5.jpg'
import dinner_6 from './category_images/dinner/dinner_6.jpg'
import dinner_7 from './category_images/dinner/dinner_7.jpg'
import desserts from './category_images/category_desserts.jpg'
import dessert_2 from './category_images/desserts/dessert_2.jpg'
import dessert_3 from './category_images/desserts/dessert_3.jpg'
import dessert_4 from './category_images/desserts/dessert_4.jpg'
import dessert_5 from './category_images/desserts/dessert_5.jpg'
import dessert_6 from './category_images/desserts/dessert_6.jpg'
import quick_and_easy from './category_images/category_quick_and_easy.jpg'
import quick_2 from './category_images/quick/quick_2.jpg'
import quick_3 from './category_images/quick/quick_3.jpg'
import quick_4 from './category_images/quick/quick_4.jpg'
import quick_5 from './category_images/quick/quick_5.jpg'
import quick_6 from './category_images/quick/quick_6.jpg'
import lunch from './category_images/category_lunch.jpg'
import lunchbox_2 from './category_images/lunchbox/lunchbox_2.jpg'
import lunchbox_3 from './category_images/lunchbox/lunchbox_3.jpg'
import lunchbox_4 from './category_images/lunchbox/lunchbox_4.jpg'
import lunchbox_5 from './category_images/lunchbox/lunchbox_5.jpg'
import lunchbox_6 from './category_images/lunchbox/lunchbox_6.jpg'
import lunchbox_7 from './category_images/lunchbox/lunchbox_7.jpg'
import vegetarian from './category_images/category_vegetarian.jpg'
import vegetarian_2 from './category_images/vegetarian/vegetarian_2.jpg'
import vegetarian_3 from './category_images/vegetarian/vegetarian_3.jpg'
import vegetarian_4 from './category_images/vegetarian/vegetarian_4.jpg'
import vegetarian_5 from './category_images/vegetarian/vegetarian_5.jpg'
import vegetarian_6 from './category_images/vegetarian/vegetarian_6.jpg'

/** The photos for each category. The first one is also the category's cover. */
export const categoryPhotos: Record<CategoryKey, StaticImageData[]> = {
  breakfast: [breakfast, breakfast_2, breakfast_3, breakfast_4, breakfast_5, breakfast_6],
  soups: [soups, soup_2, soup_3, soup_4, soup_5, soup_6, soup_7, soup_8],
  salads: [salads, salad_2, salad_3, salad_4, salad_5, salad_6, salad_7],
  dinner: [dinner, dinner_2, dinner_3, dinner_4, dinner_5, dinner_6, dinner_7],
  desserts: [desserts, dessert_2, dessert_3, dessert_4, dessert_5, dessert_6],
  quick_and_easy: [quick_and_easy, quick_2, quick_3, quick_4, quick_5, quick_6],
  lunch: [lunch, lunchbox_2, lunchbox_3, lunchbox_4, lunchbox_5, lunchbox_6, lunchbox_7],
  vegetarian: [vegetarian, vegetarian_2, vegetarian_3, vegetarian_4, vegetarian_5, vegetarian_6],
}

/** A photo for a recipe. The photos are stock pictures of the category, not of the exact dish. */
export function recipePhoto(category: string, index = 0): StaticImageData {
  const photos = categoryPhotos[category as CategoryKey] ?? categoryPhotos.dinner
  return photos[index % photos.length]
}
