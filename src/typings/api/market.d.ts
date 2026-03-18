declare namespace Api {
  /**
   * namespace Market
   *
   * backend api module: "market"
   */
  namespace Market {
    interface BondItem {
     code: string;
      name: string;
      price: number | null;
      increase_rt: number | null;
      volume: number | null;
      amount: number | null;
      turnover_rt: number | null;
      stock_code: string;
      stock_name: string;
      sprice: number | null;
      sincrease_rt: number | null;
      pb: number | null;
     convert_value: number | null;
      premium_rate: number | null;
      double_low: number | null;
      ytm: number | null;
      curr_iss_amt: number | null;
      year_left: number | null;
      rating: string;
     redeem_icon: string;
    }

    interface BondListParams {
     page?: number;
     page_size?: number;
      sort_by?: string;
      order?: 'asc' | 'desc';
      keyword?: string | null;
      trade_date?: string | null;
    }

    interface BondListResponse {
      total: number;
      items: BondItem[];
     data_date: string;
    }

    interface DashboardFactorItem {
      code: string;
      name: string;
      increase_rt: number | null;
    }

    interface DashboardFactor {
      label: string;
      count: number;
      avg: number | null;
      median: number | null;
      rise: number;
      fall: number;
      items: DashboardFactorItem[];
    }

    interface DashboardResponse {
      today_date: string;
      prev_date: string;
      market_overview: {
        total: number;
        rise: number;
        fall: number;
        flat: number;
        eq_increase: number;
        total_amount_yi: number;
        price_median: number | null;
        premium_median: number | null;
        distribution: { range: string; count: number }[];
      };
      layer_analysis: {
        price_range: { range: string; count: number; avg_increase: number | null }[];
        premium_layer: { layer: string; count: number; avg_increase: number | null }[];
        amt_layer: { layer: string; count: number; avg_increase: number | null }[];
      };
      factors: DashboardFactor[];
    }
  }
}
