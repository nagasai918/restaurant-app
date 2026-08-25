import {useEffect, useState} from 'react'
import './App.css'

const API_URL =
  'https://apis2.ccbp.in/restaurant-app/restaurant-menu-list-details'

const App = () => {
  const [restaurantData, setRestaurantData] = useState(null)
  const [activeCategory, setActiveCategory] = useState('')
  const [cartItems, setCartItems] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        const response = await fetch(API_URL)
        const data = await response.json()
        const restaurant = data[0]

        setRestaurantData(restaurant)

        if (restaurant.table_menu_list.length > 0) {
          setActiveCategory(restaurant.table_menu_list[0].menu_category_id)
        }
      } catch (error) {
        console.error('Error fetching restaurant data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchRestaurantData()
  }, [])

  const increaseQuantity = dishId => {
    setCartItems(previousItems => ({
      ...previousItems,
      [dishId]: (previousItems[dishId] || 0) + 1,
    }))
  }

  const decreaseQuantity = dishId => {
    setCartItems(previousItems => {
      const currentQuantity = previousItems[dishId] || 0

      if (currentQuantity <= 1) {
        const updatedItems = {...previousItems}
        delete updatedItems[dishId]
        return updatedItems
      }

      return {
        ...previousItems,
        [dishId]: currentQuantity - 1,
      }
    })
  }

  const getCartCount = () =>
    Object.values(cartItems).reduce((total, count) => total + count, 0)

  const getActiveCategory = () => {
    if (!restaurantData) {
      return null
    }

    return restaurantData.table_menu_list.find(
      category => category.menu_category_id === activeCategory,
    )
  }

  if (loading) {
    return (
      <div className="loader-container">
        <p>Loading...</p>
      </div>
    )
  }

  if (!restaurantData) {
    return (
      <div className="loader-container">
        <p>Unable to load restaurant data</p>
      </div>
    )
  }

  const activeCategoryData = getActiveCategory()

  return (
    <div className="restaurant-app">
      <header className="top-bar">
        <h1 className="restaurant-name">{restaurantData.restaurant_name}</h1>

        <div className="orders-container">
          <p className="orders-text">My Orders</p>

          <div className="cart-container">
            <span className="cart-icon">🛒</span>
            <span className="cart-count">{getCartCount()}</span>
          </div>
        </div>
      </header>

      <div className="category-tabs">
        {restaurantData.table_menu_list.map(category => (
          <button
            key={category.menu_category_id}
            type="button"
            className={
              activeCategory === category.menu_category_id
                ? 'category-button active'
                : 'category-button'
            }
            onClick={() => setActiveCategory(category.menu_category_id)}
          >
            {category.menu_category}
          </button>
        ))}
      </div>

      <main className="dishes-container">
        {activeCategoryData &&
          activeCategoryData.category_dishes.map(dish => {
            const quantity = cartItems[dish.dish_id] || 0
            const hasCustomizations = dish.addonCat && dish.addonCat.length > 0

            return (
              <div className="dish-card" key={dish.dish_id}>
                <div className="dish-content">
                  <div
                    className={
                      dish.dish_Type === 2
                        ? 'dish-type veg'
                        : 'dish-type non-veg'
                    }
                  >
                    <span />
                  </div>

                  <h2 className="dish-name">{dish.dish_name}</h2>

                  <p className="dish-price">
                    {dish.dish_currency} {dish.dish_price}
                  </p>

                  <p className="dish-description">{dish.dish_description}</p>

                  {hasCustomizations && (
                    <p className="customizations">Customizations available</p>
                  )}

                  {dish.dish_Availability ? (
                    <div className="quantity-container">
                      <button
                        type="button"
                        className="quantity-button"
                        onClick={() => decreaseQuantity(dish.dish_id)}
                      >
                        -
                      </button>

                      <span className="quantity">{quantity}</span>

                      <button
                        type="button"
                        className="quantity-button"
                        onClick={() => increaseQuantity(dish.dish_id)}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <p className="not-available">Not available</p>
                  )}
                </div>

                <div className="dish-right">
                  <p className="calories">{dish.dish_calories} calories</p>

                  <img
                    src={dish.dish_image}
                    alt={dish.dish_name}
                    className="dish-image"
                  />
                </div>
              </div>
            )
          })}
      </main>
    </div>
  )
}

export default App
