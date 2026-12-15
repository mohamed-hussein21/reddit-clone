import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import ProductCard from '../components/marketplace/ProductCard';
import ProductDetails from '../components/marketplace/ProductDetails';
import ProductForm from '../components/marketplace/ProductForm';
import EmptyState from '../components/common/EmptyState';
import { categories, conditions } from '../data/productConstants';
import NotFound from './NotFound';
import '../styles/marketplace.css';
import { useAuth } from '../hooks/useAuth.js';//ngyeb 3amel login wala
import {
    getMyProducts,
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    aiSearchProducts
} from '../api/products.api.js';

const pageSize = 6; // max 6 products in one page
const emptyFilters = { q: '', category: '', condition: '', minPrice: '', maxPrice: '' };// obj ll filters w intially empty

//  el main component bta3 el market place
export default function Marketplace() {

  const { id } = useParams(); // func fel react router tgyeb paramters (:id) mn url thotha f id
  //  bgeb el user el 3amel login badal
  const { user, loading: authLoading } = useAuth();
  const userId = user?._id || user?.id;
  const mine = id === 'mine';

  if (authLoading) return <p>Loading...</p>;
  if (mine && !userId) return <p>Log in to view your products.</p>;

  return (
    <MarketplaceContent
      key={mine ? 'mine-' + userId : 'market-' + userId}
      mine={mine}
      id={mine ? undefined : id}
      userId={userId}
    />
  );
}

function MarketplaceContent({ mine, id, userId }) {
  const [status, setStatus] = useState('');
  const location = useLocation();
  const fromMine = location.state?.fromMine;
  const navigate = useNavigate(); // bgyeb el func el hast3mlha 3shan a3mel navigation

  const [products, setProducts] = useState([]); // nkhazen el product temp w n3mel nupdate l ui

  const [filters, setFilters] = useState(emptyFilters);// bkhazen el filters el user mkhtarha w bageb func a3mel beha update(setfilters)
  // editted: el pagination btestakhdem akher filters el user 3amalaha submit.
  const [submittedFilters, setSubmittedFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1); // bkhazen rakam el page el user wa2ef 3leha w bgeb func aghyaro beha
  const [aiMode, setAiMode] = useState(false);// b3raf el user mkhtar normal search wala AI search default normal
  const [prompt, setPrompt] = useState('');// bkhazen el text el user byktbo fel AI search
  const [message, setMessage] = useState('');// bkhazen el message el hazhrha ll user

  // editted: states gdeda 3shan el backend integration
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // editted: bkhazen el prompt el user 3amalo submit
  const [submittedSearch, setSubmittedSearch] = useState(null);

  // editted: shelna products.find w bgeb el product mn API
  const [detail, setDetail] = useState(null);

  const product = detail?.id === id ? detail?.product : null;

  // editted: bcheck en el minimum price msh akbar mn el maximum
  const invalidRange =
    filters.minPrice !== '' &&
    filters.maxPrice !== '' &&
    Number(filters.minPrice) > Number(filters.maxPrice);

  // editted: bgeb el error message el backend b3tha
  function getErrorMessage(error) {
    return error.response?.data?.message || error.message;
  }

  // editted: bgeb el products mn el backend
  // btshtghal lma el page aw el filters aw search mode ytghyro
  useEffect(function () {

    // lw el user fateh create form aw product details
    if (id) return;

    let cancelled = false;

    async function loadProducts() {
      // lw AI mode bs el user lsa m3mlsh search
      if (aiMode && (!submittedSearch || !userId)) {
        setProducts([]);
        setHasMore(false);
        setLoading(false);
        setError('');
        return;
      }

      setLoading(true);
      setError('');
      setHasMore(false);

      try {

        let data;

        if (mine) {
          data = await getMyProducts(status, page, pageSize);
        }
        // lw el user by3mel AI search
        else if (aiMode) {
          data = await aiSearchProducts(
            submittedSearch.prompt,
            page,
            pageSize
          );
        }

        // lw normal search
        else {
          data = await getProducts(submittedFilters, page, pageSize);
        }

        // lw fe request gdeed mtst5dmsh natiget el request el adeem
        if (cancelled) return;

        setProducts(data.products);
        setHasMore(data.hasMore);

      } catch (error) {

        if (!cancelled) {
          setProducts([]);
          setError(getErrorMessage(error));
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    // editted: only submitted filters trigger a search. Ignore stale responses on cleanup.
    const timer = setTimeout(loadProducts, 0);

    return function cleanup() {
      clearTimeout(timer);
      cancelled = true;
    };

  }, [id, submittedFilters, page, aiMode, submittedSearch, userId, mine, status]);

  // editted: bgeb product mo3yan mn el backend using id
  useEffect(function () {

    // lw marketplace home aw create listing mb3tsh request
    if (!id || id === 'new') return;

    let cancelled = false;

    async function loadProduct() {
      setDetail(null);
      setMessage('');

      try {

        const data = await getProductById(id);

        if (cancelled) return;

        setDetail({
          id: id,
          product: data,
          notFound: false,
          error: ''
        });

      } catch (error) {

        if (cancelled) return;

        setDetail({
          id: id,
          product: null,
          notFound: error.response?.status === 404,
          error: getErrorMessage(error)
        });
      }
    }

    // editted: skip a pending detail request if the route changes.
    const timer = setTimeout(loadProduct, 0);

    return function cleanup() {
      clearTimeout(timer);
      cancelled = true;
    };

  }, [id]);

  //nrga3 kol haga ll awel fel search nfady el filters w nhot page 1 nfady l prompt w message
  function resetSearch() {
    setFilters(emptyFilters);
    // editted: a fresh object reloads page 1 even if the inputs were already empty.
    setSubmittedFilters({ ...emptyFilters });
    setPage(1);
    setPrompt('');
    setMessage('');

    // editted: nmsa7 el AI search el adeem
    setSubmittedSearch(null);
  }

  // func btghyer el filters lma l user yghyerha called by react w event.paramteer by react
  //btshtghal m3 kol tghyera filter tsave el adyem w tghyer el haga el etghyeret
  function changeFilter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
  }

  // editted: Search w Enter by3mlo submit lel normal search.
  function submitSearch(event) {
    event.preventDefault();
    // lw el prices msh valid mb3tsh request
    if (invalidRange) return;

    setSubmittedFilters({ ...filters, q: filters.q.trim() });
    changePage(1);
  }

  // editted: hide the old results as soon as the page number changes.
  function changePage(nextPage) {
    setLoading(true);
    setPage(nextPage);
  }

  // editted: shelna el fake AI filters
  function searchWithAI(event) {

    event.preventDefault();// nmn3 el reload b3d el sumbit 3hsan el html form fel tbe3y by3mel kda
    if (loading || !prompt.trim()) return; // lw msh kateb haga etl3 mn el func

    if (!userId) {
      setMessage('You must log in to use AI search.');
      return;
    }

    setMessage('');
    setPage(1);

    // editted: bkhazen el prompt elly hayt3mlo AI search
    setLoading(true);
    setSubmittedSearch({
      prompt: prompt.trim()
    });
  }

  // editted: removed matchesFilters()
  // el filtering by7sal fel backend dlw

  // btnady 3leha product form lma el user ydos save
  // editted: btakhod el fields el user dakhlha title,category,,, w imageFile 3shan nb3tha ll backend
  async function createListing(fields) {

    if (saving) return false;

    if (!userId) {
      setMessage('You must log in to add a product.');
      return false;
    }

    setSaving(true);
    setMessage('');

    try {

      // editted: bb3t el product data ll backend
      const listing = await createProduct(fields);

      resetSearch();
      setAiMode(false);

      // bfta7 el product el backend 3amlo
      navigate('/marketplace/' + listing._id, { replace: true });

      return true;

    } catch (error) {

      setMessage(getErrorMessage(error));
      return false;

    } finally {

      setSaving(false);
    }
  }

  // editted: b3del el product fel database badal el local array
  async function updateListing(fields) {

    if (saving) return false;

    setSaving(true);
    setMessage('');

    try {

      const updated = await updateProduct(id, fields);

      // b7afez 3la seller information el gaya mn GET product
      setDetail({
        id: id,
        product: {
          ...updated,
          seller: product.seller
        },
        notFound: false,
        error: ''
      });

      return true;

    } catch (error) {

      setMessage(getErrorMessage(error));
      return false;

    } finally {

      setSaving(false);
    }
  }

  // editted: b3ml update ll status w bstana el backend
  async function markSold() {
    return await updateListing({ status: 'sold' });
  }

  // editted: bms7 el product mn el database badal el local array
  async function deleteListing() {

    if (saving) return false;

    setSaving(true);
    setMessage('');

    try {

      await deleteProduct(id);

      resetSearch();
      setAiMode(false);

      navigate(fromMine ? '/marketplace/mine' : '/marketplace', { replace: true });

      return true;

    } catch (error) {

      setMessage(getErrorMessage(error));
      return false;

    } finally {

      setSaving(false);
    }
  }

  if (id === 'new') { //lw el user daas 3la create listinf el id= new  /marketplace/new

    // editted: bcheck el user 3amel login wala la

    if (!userId) {
      return <p>You must log in to add a product.</p>;
    }

    return (
      <section className="market">

        {/* editted: show errors and saving state */}
        {message && <p role="alert">{message}</p>}
        {saving && <p>Saving...</p>}

        <ProductForm onSave={createListing} saving={saving} onCancel={() => navigate('/marketplace')} />

      </section>
    ); // lw lagha rag3o 3la home bta3 el market
  }

  // lw feah id fel url /marketplace/12332
  if (id) {

    // editted: lw el product lsa bythamel
    if (!detail || detail.id !== id) {
      return <p>Loading product...</p>;
    }

    // editted: lw msh mwgod w el backend rag3 404
    if (detail.notFound) return <NotFound />;

    // editted: lw el request fashal
    if (detail.error) {
      return <p role="alert">{detail.error}</p>;
    }

    // editted: bgeb el seller id el 7a2e2y
    const sellerId = product.seller?._id || product.seller;

    // editted: bcheck el user howa el seller wala la
    const isSeller =
      !!userId &&
      !!sellerId &&
      String(sellerId) === String(userId);

    return (
      <section className="market">

        {/* editted: show errors and saving state */}
        {message && <p role="alert">{message}</p>}
        {saving && <p>Updating...</p>}

        <ProductDetails
          key={id}
          product={product}
          isSeller={isSeller}
          onUpdate={updateListing}
          onDelete={deleteListing}
          onSold={markSold}
          fromMine={fromMine}
          saving={saving}
        />
      </section>
    );
  }

  // editted: removed local filtering and pagination
  // msh mehtageen results, totalPages, currentPage, start, visibleProducts
  // el backend howa elly byraga3 el products bta3et kol page

  return (
    <section className="market">

      <header className="market-header">
        <h1>{mine ? 'My Products' : 'Marketplace'}</h1>

        {/* editted: el create listing lel user el 3amel login bas */}
        {userId && (
          <div className="market-actions">
            <Link className="market-switch" to={mine ? '/marketplace' : '/marketplace/mine'}>
              {mine ? 'Marketplace' : 'My Products'}
            </Link>
            <Link className="market-primary" to="/marketplace/new">Add Product</Link>
          </div>
        )}

      </header>

      {mine && (
        <div className="market-search">
          <div className="market-actions">
            {['', 'available', 'sold'].map(value => (
              <button
                key={value}
                aria-pressed={status === value}
                onClick={() => { if (status !== value) { setStatus(value); changePage(1); } }}
              >
                {value ? value[0].toUpperCase() + value.slice(1) : 'All'}
              </button>
            ))}
          </div>
        </div>
      )}

      {!mine && (
        <div className="market-search">

          <div className="market-actions">

            <button aria-pressed={!aiMode} onClick={() => { if (aiMode) { setAiMode(false); resetSearch(); } }}>
              Search
            </button>

            {/* editted: AI search needs authentication */}
            <button
              aria-pressed={aiMode}
              disabled={!userId}
              onClick={() => { setAiMode(true); resetSearch(); }}
            >
              AI search
            </button>

          </div>

          {aiMode && (
            <form className="market-row" onSubmit={searchWithAI}>
              <input
                aria-label="Describe what you want"
                placeholder="Try: a laptop under 20,000 EGP"
                value={prompt}
                onChange={event => setPrompt(event.target.value)}
                maxLength={500}
                required
              />

              {/* editted: mn3 AI requests motkrar lama el request lesa shghal */}
              <button
                className="market-primary"
                disabled={!prompt.trim() || loading || !userId}
              >
                Search
              </button>

            </form>
          )}

          {!aiMode && (
            <form className="market-normal-search" onSubmit={submitSearch}>
              <div className="market-row">
                <input type="search" aria-label="Search products" placeholder="Search products"
                  name="q" value={filters.q} onChange={changeFilter} maxLength={100} />
                <button type="submit" className="market-primary">Search</button>
              </div>

              <div className="market-filters">

                <select aria-label="Category" name="category" value={filters.category} onChange={changeFilter}>
                  <option value="">All categories</option>
                  {categories.map(category => <option key={category}>{category}</option>)}
                </select>

                <select aria-label="Condition" name="condition" value={filters.condition} onChange={changeFilter}>
                  <option value="">All conditions</option>
                  {conditions.map(condition => <option key={condition}>{condition}</option>)}
                </select>

                <input aria-label="Minimum price in EGP" type="number" min="0" step="any" placeholder="Min EGP"
                  name="minPrice" value={filters.minPrice} onChange={changeFilter} />

                <input aria-label="Maximum price in EGP" type="number" min="0" step="any" placeholder="Max EGP"
                  name="maxPrice" value={filters.maxPrice} onChange={changeFilter} />

                <button type="button" onClick={resetSearch}>Clear</button>
              </div>
            </form>
          )}

          {message && <p className="market-muted" role="status">{message}</p>}

        </div>
      )}

      {/* editted: price validation */}
      {!aiMode && invalidRange && (
        <p role="alert">
          Minimum price must be at most the maximum price.
        </p>
      )}

      {/* editted: loading and error handling */}
      {loading && <p>Loading products...</p>}

      {error && <p role="alert">{error}</p>}

      {/* editted: AI search lsa m3mlsh submit */}
      {aiMode && !submittedSearch && (
        <p>Describe what you are looking for.</p>
      )}

      {/* editted: lw el backend mrga3sh products */}
      {!loading &&
        !error &&
        (!aiMode || submittedSearch) &&
        products.length === 0 && (
          <EmptyState message={mine ? 'No products in this tab yet.' : 'No products match your search.'} />
      )}

      {/* editted: b3red el products el gaya mn el backend directly */}
      {!loading &&
        !error &&
        (!aiMode || submittedSearch) && (

        <div className="market-grid">

          {products.map(item => (
            <ProductCard fromMine={mine} key={item._id} product={item} />
          ))}

        </div>
      )}

      {/* editted: backend pagination using hasMore */}
      {!loading &&
        !error &&
        (!aiMode || submittedSearch) &&
        (page > 1 || hasMore) && (

        <nav className="market-pages" aria-label="Product pages">

          <button
            disabled={page === 1}
            onClick={() => changePage(page - 1)}
          >
            Previous
          </button>

          <span>Page {page}</span>

          <button
            disabled={!hasMore}
            onClick={() => changePage(page + 1)}
          >
            Next
          </button>

        </nav>
      )}

    </section>
  );
}
